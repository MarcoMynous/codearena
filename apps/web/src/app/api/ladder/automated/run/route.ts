import crypto from "crypto";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@codearena/auth";
import {
  db,
  automatedLadderEntries,
  playerRatings,
  matches,
  user,
  eq,
  and,
  desc,
} from "@codearena/db";
import {
  runGridPulseMatch,
  getBuiltInOpponent,
  calculateEloDelta,
  getRankTier,
  RATING_CONFIG,
  type BotController,
} from "@codearena/game-core";
import { createIsolatedBotRunner } from "@codearena/sandbox-runner";

const AUTO_POOL_ID = "bot:gridpulse:automated";

async function getOrDefaultAutoRating(userId: string) {
  const [row] = await db
    .select()
    .from(playerRatings)
    .where(
      and(
        eq(playerRatings.userId, userId),
        eq(playerRatings.poolId, AUTO_POOL_ID),
      ),
    )
    .limit(1);
  return row ?? null;
}

async function upsertAutoRating(
  userId: string,
  newRating: number,
  outcome: "win" | "loss" | "draw",
) {
  const existing = await getOrDefaultAutoRating(userId);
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
    return existing.matchesPlayed + 1;
  }

  await db.insert(playerRatings).values({
    id: crypto.randomUUID(),
    userId,
    poolId: AUTO_POOL_ID,
    rating: newRating,
    peakRating: Math.max(RATING_CONFIG.initialRating, newRating),
    matchesPlayed: 1,
    wins: outcome === "win" ? 1 : 0,
    losses: outcome === "loss" ? 1 : 0,
    draws: outcome === "draw" ? 1 : 0,
  });
  return 1;
}

/**
 * POST /api/ladder/automated/run
 * Executes a deterministic 150-tick Automated Bot Ladder match for the caller's
 * ACTIVE locked bot entry against another registered player's active bot (or
 * a ranked ladder challenger if no peer bot is registered yet).
 */
export async function POST() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [myEntry] = await db
    .select()
    .from(automatedLadderEntries)
    .where(
      and(
        eq(automatedLadderEntries.userId, session.user.id),
        eq(automatedLadderEntries.gameSlug, "gridpulse"),
      ),
    )
    .limit(1);

  if (!myEntry) {
    return NextResponse.json(
      { error: "Register a bot in the Automated Ladder first." },
      { status: 400 },
    );
  }

  if (myEntry.status !== "ACTIVE") {
    return NextResponse.json(
      { error: "Resume your automated entry before running matches." },
      { status: 409 },
    );
  }

  // Look for another player's ACTIVE automated entry first (real bot-vs-bot!)
  const activeEntries = await db
    .select({
      entry: automatedLadderEntries,
      handle: user.handle,
    })
    .from(automatedLadderEntries)
    .innerJoin(user, eq(automatedLadderEntries.userId, user.id))
    .where(
      and(
        eq(automatedLadderEntries.gameSlug, "gridpulse"),
        eq(automatedLadderEntries.status, "ACTIVE"),
      ),
    )
    .orderBy(desc(automatedLadderEntries.updatedAt))
    .limit(20);

  const peerCandidates = activeEntries.filter(
    (e) => e.entry.userId !== session.user.id,
  );
  const chosenPeer =
    peerCandidates.length > 0
      ? peerCandidates[Math.floor(Math.random() * peerCandidates.length)]!
      : null;

  const myRatingRow = await getOrDefaultAutoRating(session.user.id);
  const myRatingBefore = myRatingRow?.rating ?? RATING_CONFIG.initialRating;

  let oppLabel: string;
  let oppRatingBefore: number;
  let oppController: BotController;

  if (chosenPeer) {
    const peerRatingRow = await getOrDefaultAutoRating(chosenPeer.entry.userId);
    oppRatingBefore = peerRatingRow?.rating ?? RATING_CONFIG.initialRating;
    oppLabel = `${chosenPeer.entry.botName} v${chosenPeer.entry.versionNumber} (@${chosenPeer.handle ?? "bot"})`;
    const peerRunner = createIsolatedBotRunner(
      chosenPeer.entry.language,
      chosenPeer.entry.lockedCode,
      100,
    );
    oppController = (state) => peerRunner(state);
  } else {
    const builtIn = getBuiltInOpponent("tactical");
    oppRatingBefore = 1320;
    oppLabel = `${builtIn.name} (Ladder Bot · 1320)`;
    oppController = builtIn.controller;
  }

  const myRunner = createIsolatedBotRunner(
    myEntry.language,
    myEntry.lockedCode,
    100,
  );
  const seed = Math.floor(Math.random() * 900_000) + 100_000;

  const result = await runGridPulseMatch({
    seed,
    botA: (state) => myRunner(state),
    botB: oppController,
    maxTicks: 150,
  });

  const scoreAVal: 0 | 0.5 | 1 =
    result.winner === "A" ? 1 : result.winner === "B" ? 0 : 0.5;
  const myDelta = calculateEloDelta(myRatingBefore, oppRatingBefore, scoreAVal, 32);
  const myRatingAfter = Math.max(100, myRatingBefore + myDelta);
  const myMatchesPlayed = await upsertAutoRating(
    session.user.id,
    myRatingAfter,
    result.winner === "A" ? "win" : result.winner === "B" ? "loss" : "draw",
  );

  if (chosenPeer) {
    const peerDelta = calculateEloDelta(
      oppRatingBefore,
      myRatingBefore,
      result.winner === "B" ? 1 : result.winner === "A" ? 0 : 0.5,
      32,
    );
    await upsertAutoRating(
      chosenPeer.entry.userId,
      Math.max(100, oppRatingBefore + peerDelta),
      result.winner === "B" ? "win" : result.winner === "A" ? "loss" : "draw",
    );
  }

  const now = new Date();
  await db
    .update(automatedLadderEntries)
    .set({ lastMatchAt: now })
    .where(eq(automatedLadderEntries.id, myEntry.id));

  const matchId = crypto.randomUUID();
  await db.insert(matches).values({
    id: matchId,
    mode: "automated",
    poolId: AUTO_POOL_ID,
    gameSlug: "gridpulse",
    seed,
    userId: session.user.id,
    botId: myEntry.botId,
    botName: `${myEntry.botName} v${myEntry.versionNumber}`,
    opponentLabel: oppLabel,
    winner: result.winner,
    scoreA: result.scoreA,
    scoreB: result.scoreB,
    eloBefore: myRatingBefore,
    eloAfter: myRatingAfter,
    eloDelta: myDelta,
    replayJson: JSON.stringify({
      walls: result.walls,
      frames: result.frames,
    }),
  });

  return NextResponse.json({
    matchId,
    seed,
    winner: result.winner,
    scoreA: result.scoreA,
    scoreB: result.scoreB,
    eloBefore: myRatingBefore,
    eloAfter: myRatingAfter,
    eloDelta: myDelta,
    matchesPlayed: myMatchesPlayed,
    tier: getRankTier(myRatingAfter, myMatchesPlayed),
    botName: `${myEntry.botName} v${myEntry.versionNumber}`,
    opponentLabel: oppLabel,
  });
}
