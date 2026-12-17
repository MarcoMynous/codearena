import React from "react";
import { db, playerRatings, eq, and } from "@codearena/db";
import { getRankTier, RATING_CONFIG } from "@codearena/game-core";
import { requireOnboardedPlayer } from "@/lib/session";
import { CodingDuelConfigClient } from "@/components/arena/CodingDuelConfigClient";

export const dynamic = "force-dynamic";

export default async function ArenaDuelsPage() {
  const player = await requireOnboardedPlayer();
  const [duel] = await db
    .select({
      rating: playerRatings.rating,
      matchesPlayed: playerRatings.matchesPlayed,
    })
    .from(playerRatings)
    .where(
      and(
        eq(playerRatings.userId, player.id),
        eq(playerRatings.poolId, "coding_duel:standard"),
      ),
    )
    .limit(1);

  const rating = duel?.rating ?? RATING_CONFIG.initialRating;
  const matchesPlayed = duel?.matchesPlayed ?? 0;

  return (
    <CodingDuelConfigClient
      user={player}
      duelRating={{
        rating,
        matchesPlayed,
        tier: getRankTier(rating, matchesPlayed),
      }}
    />
  );
}
