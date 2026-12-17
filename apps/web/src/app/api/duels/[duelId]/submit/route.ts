import crypto from "crypto";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@codearena/auth";
import {
  db,
  codingDuels,
  duelSubmissions,
  playerRatings,
  eq,
  and,
  desc,
} from "@codearena/db";
import { calculateEloDelta, RATING_CONFIG } from "@codearena/game-core";
import { judgeCodingDuelSubmission } from "@codearena/sandbox-runner";
import { getDuelProblem } from "@/lib/duel-catalog";

const POOL_ID = "coding_duel:standard";

async function upsertDuelRating(
  userId: string,
  newRating: number,
  outcome: "win" | "loss" | "draw",
) {
  const [existing] = await db
    .select()
    .from(playerRatings)
    .where(and(eq(playerRatings.userId, userId), eq(playerRatings.poolId, POOL_ID)))
    .limit(1);

  if (existing) {
    await db
      .update(playerRatings)
      .set({
        rating: newRating,
        peakRating: Math.max(existing.peakRating, newRating),
        matchesPlayed: existing.matchesPlayed + 1,
        wins: existing.wins + (outcome === "win" ? 1 : 0),
        losses: existing.losses + (outcome === "loss" ? 1 : 0),
        draws: existing.draws + (outcome === "draw" ? 1 : 0),
        updatedAt: new Date(),
      })
      .where(eq(playerRatings.id, existing.id));
  } else {
    await db.insert(playerRatings).values({
      id: crypto.randomUUID(),
      userId,
      poolId: POOL_ID,
      rating: newRating,
      peakRating: Math.max(RATING_CONFIG.initialRating, newRating),
      matchesPlayed: 1,
      wins: outcome === "win" ? 1 : 0,
      losses: outcome === "loss" ? 1 : 0,
      draws: outcome === "draw" ? 1 : 0,
    });
  }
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
  const isHost = duel.hostUserId === userId;
  const isGuest = duel.guestUserId === userId;
  if (!isHost && !isGuest) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (duel.status !== "ACTIVE") {
    return NextResponse.json(
      { error: "Match is no longer accepting submissions." },
      { status: 409 },
    );
  }

  // Server-enforced 3-second submission rate limit
  const [lastSub] = await db
    .select({ submittedAt: duelSubmissions.submittedAt })
    .from(duelSubmissions)
    .where(
      and(
        eq(duelSubmissions.duelId, duel.id),
        eq(duelSubmissions.userId, userId),
      ),
    )
    .orderBy(desc(duelSubmissions.submittedAt))
    .limit(1);

  if (lastSub && Date.now() - lastSub.submittedAt.getTime() < 3_000) {
    return NextResponse.json(
      { error: "Please wait 3 seconds between official submissions." },
      { status: 429 },
    );
  }

  const body = (await req.json().catch(() => ({}))) as { code?: string };
  const code = typeof body.code === "string" ? body.code : "";
  const submittedAt = new Date();

  const problem = getDuelProblem(duel.problemSlug);
  const result = judgeCodingDuelSubmission(code, problem.testCases, 250);

  const subId = crypto.randomUUID();
  await db.insert(duelSubmissions).values({
    id: subId,
    duelId: duel.id,
    userId,
    language: duel.language,
    sourceCode: code,
    verdict: result.verdict,
    passedCount: result.passedCount,
    totalCount: result.totalCount,
    runtimeMs: Math.round(result.totalRuntimeMs),
    isOfficial: true,
    submittedAt,
  });

  const bestPassed = Math.max(
    isHost ? duel.hostBestPassed : duel.guestBestPassed,
    result.passedCount,
  );

  // First fully accepted solution wins!
  let matchCompleted = false;
  let hostDelta = 0;
  let guestDelta = 0;

  if (result.verdict === "Accepted") {
    matchCompleted = true;
    const winnerHandle = isHost ? duel.hostHandle : (duel.guestHandle ?? "player");

    if (duel.mode === "ranked") {
      if (duel.isSoloChallenge) {
        hostDelta = calculateEloDelta(duel.hostRatingBefore, 1200, 1, 32);
        await upsertDuelRating(
          duel.hostUserId,
          Math.max(100, duel.hostRatingBefore + hostDelta),
          "win",
        );
      } else if (duel.guestUserId) {
        hostDelta = calculateEloDelta(
          duel.hostRatingBefore,
          duel.guestRatingBefore,
          isHost ? 1 : 0,
          32,
        );
        guestDelta = calculateEloDelta(
          duel.guestRatingBefore,
          duel.hostRatingBefore,
          isHost ? 0 : 1,
          32,
        );
        await Promise.all([
          upsertDuelRating(
            duel.hostUserId,
            Math.max(100, duel.hostRatingBefore + hostDelta),
            isHost ? "win" : "loss",
          ),
          upsertDuelRating(
            duel.guestUserId,
            Math.max(100, duel.guestRatingBefore + guestDelta),
            isHost ? "loss" : "win",
          ),
        ]);
      }
    }

    await db
      .update(codingDuels)
      .set({
        status: "COMPLETED",
        winnerUserId: userId,
        winReason: `@${winnerHandle} submitted the first fully accepted solution (${result.passedCount}/${result.totalCount} tests)`,
        hostBestPassed: isHost ? bestPassed : duel.hostBestPassed,
        guestBestPassed: isHost ? duel.guestBestPassed : bestPassed,
        hostStatus: isHost ? "Accepted" : duel.hostStatus,
        guestStatus: isHost ? duel.guestStatus : "Accepted",
        hostEloDelta: hostDelta,
        guestEloDelta: guestDelta,
        completedAt: submittedAt,
      })
      .where(eq(codingDuels.id, duel.id));
  } else {
    await db
      .update(codingDuels)
      .set(
        isHost
          ? { hostBestPassed: bestPassed, hostStatus: result.verdict, hostLastSeenAt: submittedAt }
          : { guestBestPassed: bestPassed, guestStatus: result.verdict, guestLastSeenAt: submittedAt },
      )
      .where(eq(codingDuels.id, duel.id));
  }

  return NextResponse.json({
    submissionId: subId,
    matchCompleted,
    ...result,
  });
}
