import React from "react";
import { db, playerRatings, eq } from "@codearena/db";
import { requireOnboardedPlayer } from "@/lib/session";
import { LadderHomeClient } from "@/components/ladder/LadderHomeClient";

export const dynamic = "force-dynamic";

export default async function LeaderboardPage() {
  const player = await requireOnboardedPlayer();
  const ratings = await db
    .select({
      poolId: playerRatings.poolId,
      rating: playerRatings.rating,
      peakRating: playerRatings.peakRating,
      matchesPlayed: playerRatings.matchesPlayed,
      wins: playerRatings.wins,
      losses: playerRatings.losses,
      draws: playerRatings.draws,
    })
    .from(playerRatings)
    .where(eq(playerRatings.userId, player.id));

  return <LadderHomeClient user={player} ratings={ratings} />;
}
