import crypto from "crypto";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@codearena/auth";
import { db, codingDuels, playerRatings, eq, and, desc } from "@codearena/db";
import { RATING_CONFIG } from "@codearena/game-core";
import {
  generateRoomCode,
  pickRandomDuelProblem,
} from "@/lib/duel-catalog";

const POOL_ID = "coding_duel:standard";

async function getUserDuelRating(userId: string): Promise<number> {
  const [row] = await db
    .select({ rating: playerRatings.rating })
    .from(playerRatings)
    .where(and(eq(playerRatings.userId, userId), eq(playerRatings.poolId, POOL_ID)))
    .limit(1);
  return row?.rating ?? RATING_CONFIG.initialRating;
}

export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const u = session.user as typeof session.user & { handle?: string | null };
  const handle = u.handle ?? u.email.split("@")[0] ?? "player";

  let body: { mode?: string; language?: string } = {};
  try {
    body = (await req.json()) as typeof body;
  } catch {
    // default empty
  }

  const mode: "ranked" | "casual" | "private" =
    body.mode === "casual" || body.mode === "private" ? body.mode : "ranked";
  const language =
    body.language === "python" || body.language === "typescript"
      ? body.language
      : "javascript";

  const myRating = await getUserDuelRating(u.id);

  // For public ranked/casual matchmaking, try to join an active WAITING lobby
  // whose host was seen within the last 20 seconds (low-latency real PvP matching)
  if (mode !== "private") {
    const waitingRooms = await db
      .select()
      .from(codingDuels)
      .where(and(eq(codingDuels.mode, mode), eq(codingDuels.status, "WAITING")))
      .orderBy(desc(codingDuels.createdAt))
      .limit(10);

    const now = Date.now();
    const matchable = waitingRooms.find(
      (r) =>
        r.hostUserId !== u.id &&
        !r.guestUserId &&
        now - r.hostLastSeenAt.getTime() <= 20_000,
    );

    if (matchable) {
      const startedAt = new Date();
      const expiresAt = new Date(startedAt.getTime() + matchable.durationSec * 1000);
      await db
        .update(codingDuels)
        .set({
          guestUserId: u.id,
          guestHandle: handle,
          guestRatingBefore: myRating,
          guestReady: true,
          hostReady: true,
          guestLastSeenAt: startedAt,
          hostStatus: "Writing",
          guestStatus: "Writing",
          status: "ACTIVE",
          startedAt,
          expiresAt,
        })
        .where(eq(codingDuels.id, matchable.id));

      return NextResponse.json({
        duelId: matchable.id,
        roomCode: matchable.roomCode,
        matched: true,
      });
    }
  }

  // Otherwise create a fresh WAITING room with a shareable ARENA-XXXX code
  const problem = pickRandomDuelProblem();
  const duelId = crypto.randomUUID();
  const roomCode = generateRoomCode();

  await db.insert(codingDuels).values({
    id: duelId,
    roomCode,
    mode,
    status: "WAITING",
    problemSlug: problem.slug,
    language,
    durationSec: 1200,
    hostUserId: u.id,
    hostHandle: handle,
    hostRatingBefore: myRating,
    hostReady: true,
    hostLastSeenAt: new Date(),
    hostStatus: "Waiting",
    totalTests: problem.testCases.length,
  });

  return NextResponse.json({
    duelId,
    roomCode,
    matched: false,
  });
}
