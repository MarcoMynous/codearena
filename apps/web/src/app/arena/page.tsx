import React from "react";
import { db, botProjects, playerRatings, matches, eq, and, desc } from "@codearena/db";
import { getRankTier, RATING_CONFIG } from "@codearena/game-core";
import { requireOnboardedPlayer } from "@/lib/session";
import { ArenaHomeClient } from "@/components/arena/ArenaHomeClient";

export const dynamic = "force-dynamic";

export default async function ArenaPage() {
  const player = await requireOnboardedPlayer();

  const [bots, [botRating], recentMatchRows] = await Promise.all([
    db
      .select({
        id: botProjects.id,
        name: botProjects.name,
        language: botProjects.language,
        deployedVersionNumber: botProjects.deployedVersionNumber,
        isValidated: botProjects.isValidated,
      })
      .from(botProjects)
      .where(eq(botProjects.userId, player.id))
      .orderBy(desc(botProjects.updatedAt)),
    db
      .select({
        rating: playerRatings.rating,
        matchesPlayed: playerRatings.matchesPlayed,
      })
      .from(playerRatings)
      .where(
        and(
          eq(playerRatings.userId, player.id),
          eq(playerRatings.poolId, "bot:gridpulse:live"),
        ),
      )
      .limit(1),
    db
      .select({
        id: matches.id,
        mode: matches.mode,
        botName: matches.botName,
        opponentLabel: matches.opponentLabel,
        winner: matches.winner,
        scoreA: matches.scoreA,
        scoreB: matches.scoreB,
        eloBefore: matches.eloBefore,
        eloAfter: matches.eloAfter,
        eloDelta: matches.eloDelta,
        seed: matches.seed,
        createdAt: matches.createdAt,
      })
      .from(matches)
      .where(eq(matches.userId, player.id))
      .orderBy(desc(matches.createdAt))
      .limit(10),
  ]);

  const ratingValue = botRating?.rating ?? RATING_CONFIG.initialRating;
  const matchesPlayed = botRating?.matchesPlayed ?? 0;

  return (
    <ArenaHomeClient
      user={player}
      bots={bots}
      recentMatches={recentMatchRows.map((m) => ({
        ...m,
        createdAt: m.createdAt.toISOString(),
      }))}
      botLiveRating={{
        rating: ratingValue,
        matchesPlayed,
        tier: getRankTier(ratingValue, matchesPlayed),
      }}
    />
  );
}
