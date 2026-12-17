import React from "react";
import { db, playerRatings, eq, and } from "@codearena/db";
import { getRankTier, RATING_CONFIG } from "@codearena/game-core";
import { requireOnboardedPlayer } from "@/lib/session";
import { FlagHeistArenaClient } from "@/components/arena/FlagHeistArenaClient";

export const dynamic = "force-dynamic";

export default async function FlagHeistArenaPage() {
  const player = await requireOnboardedPlayer();
  const [row] = await db
    .select({
      rating: playerRatings.rating,
      matchesPlayed: playerRatings.matchesPlayed,
    })
    .from(playerRatings)
    .where(
      and(
        eq(playerRatings.userId, player.id),
        eq(playerRatings.poolId, "bot:flagheist:live"),
      ),
    )
    .limit(1);

  const rating = row?.rating ?? RATING_CONFIG.initialRating;
  const matchesPlayed = row?.matchesPlayed ?? 0;

  return (
    <FlagHeistArenaClient
      user={player}
      initialRating={{
        rating,
        matchesPlayed,
        tier: getRankTier(rating, matchesPlayed),
      }}
    />
  );
}
