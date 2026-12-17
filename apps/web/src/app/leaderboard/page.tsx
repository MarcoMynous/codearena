import React from "react";
import { db, playerRatings, user, eq, desc } from "@codearena/db";
import { requireOnboardedPlayer } from "@/lib/session";
import { LadderHomeClient } from "@/components/ladder/LadderHomeClient";

export const dynamic = "force-dynamic";

export default async function LeaderboardPage() {
  const player = await requireOnboardedPlayer();

  const [myRatings, allStandings] = await Promise.all([
    db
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
      .where(eq(playerRatings.userId, player.id)),
    db
      .select({
        userId: playerRatings.userId,
        handle: user.handle,
        countryCode: user.countryCode,
        poolId: playerRatings.poolId,
        rating: playerRatings.rating,
        peakRating: playerRatings.peakRating,
        matchesPlayed: playerRatings.matchesPlayed,
        wins: playerRatings.wins,
        losses: playerRatings.losses,
        draws: playerRatings.draws,
      })
      .from(playerRatings)
      .innerJoin(user, eq(playerRatings.userId, user.id))
      .orderBy(desc(playerRatings.rating), desc(playerRatings.matchesPlayed))
      .limit(100),
  ]);

  return (
    <LadderHomeClient
      user={player}
      ratings={myRatings}
      standings={allStandings.map((row) => ({
        ...row,
        handle: row.handle ?? "player",
        countryCode: row.countryCode ?? "NG",
      }))}
    />
  );
}
