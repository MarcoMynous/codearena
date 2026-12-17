import crypto from "crypto";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@codearena/auth";
import { db, botProjects, playerRatings, matches, eq, and } from "@codearena/db";
import {
  runGridPulseMatch,
  getBuiltInOpponent,
  calculateEloDelta,
  getRankTier,
  RATING_CONFIG,
  type BuiltInOpponentId,
} from "@codearena/game-core";
import { createIsolatedBotRunner } from "@codearena/sandbox-runner";

const OPPONENT_RATINGS: Record<BuiltInOpponentId, number> = {
  wanderer: 1050,
  greedy: 1220,
  tactical: 1380,
};

const POOL_ID = "bot:gridpulse:live";

export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: {
    botId?: string;
    mode?: string;
    opponentTier?: string;
    seed?: number;
  };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const botId = typeof body.botId === "string" ? body.botId.trim() : "";
  if (!botId) {
    return NextResponse.json({ error: "botId is required" }, { status: 400 });
  }

  const mode: "ranked" | "casual" = body.mode === "casual" ? "casual" : "ranked";
  const opponentTier: BuiltInOpponentId =
    body.opponentTier === "wanderer" ||
    body.opponentTier === "greedy" ||
    body.opponentTier === "tactical"
      ? body.opponentTier
      : "greedy";

  const [bot] = await db
    .select()
    .from(botProjects)
    .where(and(eq(botProjects.id, botId), eq(botProjects.userId, session.user.id)))
    .limit(1);

  if (!bot) {
    return NextResponse.json({ error: "Bot project not found" }, { status: 404 });
  }

  const seed =
    typeof body.seed === "number" && Number.isFinite(body.seed)
      ? Math.floor(body.seed)
      : Math.floor(Math.random() * 900_000) + 100_000;

  const opponent = getBuiltInOpponent(opponentTier);
  const opponentRating = OPPONENT_RATINGS[opponentTier];

  const userController = createIsolatedBotRunner(
    bot.language,
    bot.draftCode,
    100,
  );
  const result = await runGridPulseMatch({
    seed,
    botA: (state) => userController(state),
    botB: opponent.controller,
    maxTicks: 150,
  });

  const [existingRating] = await db
    .select()
    .from(playerRatings)
    .where(
      and(
        eq(playerRatings.userId, session.user.id),
        eq(playerRatings.poolId, POOL_ID),
      ),
    )
    .limit(1);

  const eloBefore = existingRating?.rating ?? RATING_CONFIG.initialRating;
  const currentMatches = existingRating?.matchesPlayed ?? 0;
  const currentWins = existingRating?.wins ?? 0;
  const currentLosses = existingRating?.losses ?? 0;
  const currentDraws = existingRating?.draws ?? 0;
  const currentPeak = existingRating?.peakRating ?? RATING_CONFIG.initialRating;

  let eloDelta = 0;
  let eloAfter = eloBefore;
  let matchesPlayed = currentMatches;

  if (mode === "ranked") {
    const actualScore: 0 | 0.5 | 1 =
      result.winner === "A" ? 1 : result.winner === "B" ? 0 : 0.5;
    eloDelta = calculateEloDelta(
      eloBefore,
      opponentRating,
      actualScore,
      RATING_CONFIG.defaultKFactor,
    );
    eloAfter = Math.max(100, eloBefore + eloDelta);
    matchesPlayed = currentMatches + 1;
    const nextWins = currentWins + (result.winner === "A" ? 1 : 0);
    const nextLosses = currentLosses + (result.winner === "B" ? 1 : 0);
    const nextDraws = currentDraws + (result.winner === "DRAW" ? 1 : 0);
    const nextPeak = Math.max(currentPeak, eloAfter);

    if (existingRating) {
      await db
        .update(playerRatings)
        .set({
          rating: eloAfter,
          peakRating: nextPeak,
          matchesPlayed,
          wins: nextWins,
          losses: nextLosses,
          draws: nextDraws,
          updatedAt: new Date(),
        })
        .where(eq(playerRatings.id, existingRating.id));
    } else {
      await db.insert(playerRatings).values({
        id: crypto.randomUUID(),
        userId: session.user.id,
        poolId: POOL_ID,
        rating: eloAfter,
        peakRating: nextPeak,
        matchesPlayed,
        wins: nextWins,
        losses: nextLosses,
        draws: nextDraws,
      });
    }
  }

  const matchId = crypto.randomUUID();
  await db.insert(matches).values({
    id: matchId,
    mode,
    poolId: POOL_ID,
    gameSlug: bot.gameSlug,
    seed,
    userId: session.user.id,
    botId: bot.id,
    botName: bot.name,
    opponentLabel: `${opponent.name} (${opponentRating})`,
    winner: result.winner,
    scoreA: result.scoreA,
    scoreB: result.scoreB,
    eloBefore,
    eloAfter,
    eloDelta,
    replayJson: JSON.stringify({
      walls: result.walls,
      frames: result.frames,
    }),
  });

  const newTier = getRankTier(eloAfter, matchesPlayed);

  return NextResponse.json({
    matchId,
    mode,
    seed,
    winner: result.winner,
    scoreA: result.scoreA,
    scoreB: result.scoreB,
    eloBefore,
    eloAfter,
    eloDelta,
    matchesPlayed,
    newTier,
    botName: bot.name,
    opponentName: opponent.name,
    opponentRating,
    walls: result.walls,
    frames: result.frames,
  });
}
