import crypto from "crypto";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@codearena/auth";
import { db, playerRatings, matches, eq, and } from "@codearena/db";
import {
  runFlagHeistMatch,
  getFlagHeistOpponent,
  calculateEloDelta,
  getRankTier,
  RATING_CONFIG,
  FLAGHEIST_STARTER_JS,
  type FlagHeistOpponentId,
} from "@codearena/game-core";
import { createIsolatedBotRunner } from "@codearena/sandbox-runner";

const POOL_ID = "bot:flagheist:live";

export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    code?: string;
    botName?: string;
    mode?: string;
    opponent?: string;
  };

  const code =
    typeof body.code === "string" && body.code.trim().length > 0
      ? body.code
      : FLAGHEIST_STARTER_JS;
  const botName =
    typeof body.botName === "string" && body.botName.trim().length > 0
      ? body.botName.trim().slice(0, 48)
      : "FlagHeist Bot";
  const mode: "ranked" | "casual" = body.mode === "casual" ? "casual" : "ranked";
  const oppId: FlagHeistOpponentId =
    body.opponent === "interceptor" ? "interceptor" : "runner";

  const opp = getFlagHeistOpponent(oppId);
  const runner = createIsolatedBotRunner("javascript", code, 100);
  const seed = Math.floor(Math.random() * 900_000) + 100_000;

  const result = await runFlagHeistMatch({
    seed,
    botA: (state) => runner(state),
    botB: opp.controller,
    maxTicks: 150,
  });

  const [existing] = await db
    .select()
    .from(playerRatings)
    .where(
      and(
        eq(playerRatings.userId, session.user.id),
        eq(playerRatings.poolId, POOL_ID),
      ),
    )
    .limit(1);

  const eloBefore = existing?.rating ?? RATING_CONFIG.initialRating;
  const prevMatches = existing?.matchesPlayed ?? 0;
  let eloDelta = 0;
  let eloAfter = eloBefore;
  let matchesPlayed = prevMatches;

  if (mode === "ranked") {
    const scoreVal: 0 | 0.5 | 1 =
      result.winner === "A" ? 1 : result.winner === "B" ? 0 : 0.5;
    eloDelta = calculateEloDelta(eloBefore, opp.rating, scoreVal, 32);
    eloAfter = Math.max(100, eloBefore + eloDelta);
    matchesPlayed = prevMatches + 1;

    if (existing) {
      await db
        .update(playerRatings)
        .set({
          rating: eloAfter,
          peakRating: Math.max(existing.peakRating, eloAfter),
          matchesPlayed,
          wins: existing.wins + (result.winner === "A" ? 1 : 0),
          losses: existing.losses + (result.winner === "B" ? 1 : 0),
          draws: existing.draws + (result.winner === "DRAW" ? 1 : 0),
          updatedAt: new Date(),
        })
        .where(eq(playerRatings.id, existing.id));
    } else {
      await db.insert(playerRatings).values({
        id: crypto.randomUUID(),
        userId: session.user.id,
        poolId: POOL_ID,
        rating: eloAfter,
        peakRating: Math.max(RATING_CONFIG.initialRating, eloAfter),
        matchesPlayed: 1,
        wins: result.winner === "A" ? 1 : 0,
        losses: result.winner === "B" ? 1 : 0,
        draws: result.winner === "DRAW" ? 1 : 0,
      });
    }
  }

  const matchId = crypto.randomUUID();
  await db.insert(matches).values({
    id: matchId,
    mode,
    poolId: POOL_ID,
    gameSlug: "flagheist",
    seed,
    userId: session.user.id,
    botName,
    opponentLabel: `${opp.name} (${opp.rating})`,
    winner: result.winner,
    scoreA: result.capturesA,
    scoreB: result.capturesB,
    eloBefore,
    eloAfter,
    eloDelta,
  });

  return NextResponse.json({
    matchId,
    mode,
    seed,
    winner: result.winner,
    capturesA: result.capturesA,
    capturesB: result.capturesB,
    eloBefore,
    eloAfter,
    eloDelta,
    matchesPlayed,
    tier: getRankTier(eloAfter, matchesPlayed),
    botName,
    opponentName: opp.name,
    walls: result.walls,
    frames: result.frames,
  });
}
