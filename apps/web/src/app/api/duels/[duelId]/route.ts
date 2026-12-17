import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@codearena/auth";
import { db, codingDuels, duelSubmissions, eq, and, desc } from "@codearena/db";
import { computePresence, getDuelProblem } from "@/lib/duel-catalog";

export async function GET(
  _req: Request,
  context: { params: Promise<{ duelId: string }> },
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { duelId } = await context.params;
  const [duel] = await db
    .select()
    .from(codingDuels)
    .where(eq(codingDuels.id, duelId))
    .limit(1);

  if (!duel) {
    return NextResponse.json({ error: "Match not found" }, { status: 404 });
  }

  const userId = session.user.id;
  const isHost = duel.hostUserId === userId;
  const isGuest = duel.guestUserId === userId;

  if (!isHost && !isGuest) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const now = new Date();

  // Lightweight heartbeat update for caller's live presence
  if (duel.status === "WAITING" || duel.status === "ACTIVE") {
    if (isHost) {
      await db
        .update(codingDuels)
        .set({ hostLastSeenAt: now })
        .where(eq(codingDuels.id, duel.id));
    } else if (isGuest) {
      await db
        .update(codingDuels)
        .set({ guestLastSeenAt: now })
        .where(eq(codingDuels.id, duel.id));
    }
  }

  // Server-authoritative timeout finalization
  let currentStatus = duel.status;
  let winnerUserId = duel.winnerUserId;
  let winReason = duel.winReason;

  if (
    duel.status === "ACTIVE" &&
    duel.expiresAt &&
    now.getTime() >= duel.expiresAt.getTime()
  ) {
    currentStatus = "COMPLETED";
    if (duel.hostBestPassed > duel.guestBestPassed) {
      winnerUserId = duel.hostUserId;
      winReason = `Time expired — @${duel.hostHandle} passed more official tests (${duel.hostBestPassed}/${duel.totalTests})`;
    } else if (duel.guestBestPassed > duel.hostBestPassed && duel.guestUserId) {
      winnerUserId = duel.guestUserId;
      winReason = `Time expired — @${duel.guestHandle} passed more official tests (${duel.guestBestPassed}/${duel.totalTests})`;
    } else {
      winnerUserId = "DRAW";
      winReason = `Time expired — tied at ${duel.hostBestPassed}/${duel.totalTests} tests`;
    }

    await db
      .update(codingDuels)
      .set({
        status: "COMPLETED",
        winnerUserId,
        winReason,
        completedAt: now,
      })
      .where(eq(codingDuels.id, duel.id));
  }

  const mySubs = await db
    .select({
      id: duelSubmissions.id,
      verdict: duelSubmissions.verdict,
      passedCount: duelSubmissions.passedCount,
      totalCount: duelSubmissions.totalCount,
      runtimeMs: duelSubmissions.runtimeMs,
      submittedAt: duelSubmissions.submittedAt,
    })
    .from(duelSubmissions)
    .where(
      and(
        eq(duelSubmissions.duelId, duel.id),
        eq(duelSubmissions.userId, userId),
      ),
    )
    .orderBy(desc(duelSubmissions.submittedAt))
    .limit(15);

  const problem = getDuelProblem(duel.problemSlug);

  const oppLastSeen = isHost ? duel.guestLastSeenAt : duel.hostLastSeenAt;
  const oppPresence = duel.isSoloChallenge
    ? "connected"
    : computePresence(oppLastSeen);

  return NextResponse.json({
    serverNow: now.toISOString(),
    duel: {
      id: duel.id,
      roomCode: duel.roomCode,
      mode: duel.mode,
      status: currentStatus,
      language: duel.language,
      durationSec: duel.durationSec,
      totalTests: duel.totalTests,
      isSoloChallenge: duel.isSoloChallenge,
      startedAt: duel.startedAt?.toISOString() ?? null,
      expiresAt: duel.expiresAt?.toISOString() ?? null,
      winnerUserId,
      winReason,
      hostEloDelta: duel.hostEloDelta,
      guestEloDelta: duel.guestEloDelta,
    },
    problem: {
      slug: problem.slug,
      title: problem.title,
      difficulty: problem.difficulty,
      topic: problem.topic,
      timeLimitMs: problem.timeLimitMs,
      memoryLimitMb: problem.memoryLimitMb,
      statement: problem.statement,
      constraints: problem.constraints,
      examples: problem.examples,
      starterJs: problem.starterJs,
    },
    me: {
      role: isHost ? "host" : "guest",
      userId,
      handle: isHost ? duel.hostHandle : (duel.guestHandle ?? "challenger"),
      rating: isHost ? duel.hostRatingBefore : duel.guestRatingBefore,
      bestPassed: isHost ? duel.hostBestPassed : duel.guestBestPassed,
      status: isHost ? duel.hostStatus : duel.guestStatus,
      presence: "connected" as const,
    },
    opponent: duel.isSoloChallenge
      ? {
          joined: true,
          handle: "CodeArena Benchmark",
          rating: 1200,
          bestPassed: 0,
          status: "Timed Target",
          presence: "connected" as const,
          lastSeenAgoMs: 0,
        }
      : {
          joined: Boolean(isHost ? duel.guestUserId : duel.hostUserId),
          handle: isHost ? duel.guestHandle : duel.hostHandle,
          rating: isHost ? duel.guestRatingBefore : duel.hostRatingBefore,
          bestPassed: isHost ? duel.guestBestPassed : duel.hostBestPassed,
          status: isHost ? duel.guestStatus : duel.hostStatus,
          presence: oppPresence,
          lastSeenAgoMs: oppLastSeen
            ? Math.max(0, now.getTime() - oppLastSeen.getTime())
            : null,
        },
    mySubmissions: mySubs.map((s) => ({
      ...s,
      submittedAt: s.submittedAt.toISOString(),
    })),
  });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ duelId: string }> },
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { duelId } = await context.params;
  const [duel] = await db
    .select()
    .from(codingDuels)
    .where(eq(codingDuels.id, duelId))
    .limit(1);

  if (!duel) {
    return NextResponse.json({ error: "Match not found" }, { status: 404 });
  }

  const userId = session.user.id;
  if (duel.hostUserId !== userId && duel.guestUserId !== userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    action?: string;
    solo?: boolean;
  };

  if (body.action === "start" && duel.status === "WAITING") {
    if (!duel.guestUserId && !body.solo) {
      return NextResponse.json(
        { error: "Waiting for an opponent to join before starting." },
        { status: 400 },
      );
    }

    const startedAt = new Date();
    const expiresAt = new Date(startedAt.getTime() + duel.durationSec * 1000);

    await db
      .update(codingDuels)
      .set({
        status: "ACTIVE",
        isSoloChallenge: Boolean(body.solo && !duel.guestUserId),
        hostStatus: "Writing",
        guestStatus: duel.guestUserId ? "Writing" : "Timed Target",
        startedAt,
        expiresAt,
      })
      .where(eq(codingDuels.id, duel.id));

    return NextResponse.json({ ok: true, status: "ACTIVE" });
  }

  if (body.action === "forfeit" && duel.status === "ACTIVE") {
    const isHost = duel.hostUserId === userId;
    const winnerId = isHost ? (duel.guestUserId ?? "DRAW") : duel.hostUserId;
    const loserHandle = isHost ? duel.hostHandle : (duel.guestHandle ?? "player");

    await db
      .update(codingDuels)
      .set({
        status: "COMPLETED",
        winnerUserId: winnerId,
        winReason: `@${loserHandle} forfeited the duel`,
        completedAt: new Date(),
      })
      .where(eq(codingDuels.id, duel.id));

    return NextResponse.json({ ok: true, status: "COMPLETED" });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}
