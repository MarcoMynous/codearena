import React from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@codearena/auth";
import { db, botProjects, playerRatings, matches, eq, desc } from "@codearena/db";
import { getRankTier, RATING_CONFIG } from "@codearena/game-core";
import { DashboardClient } from "@/components/dashboard/DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/sign-in");
  }

  const u = session.user as typeof session.user & {
    handle?: string | null;
    primaryLanguage?: string | null;
    planTier?: string | null;
    onboardingCompleted?: boolean;
  };

  if (!u.onboardingCompleted || !u.handle) {
    redirect("/onboarding");
  }

  const [bots, ratings, recentMatchRows] = await Promise.all([
    db
      .select({
        id: botProjects.id,
        name: botProjects.name,
        language: botProjects.language,
        gameSlug: botProjects.gameSlug,
      })
      .from(botProjects)
      .where(eq(botProjects.userId, u.id))
      .orderBy(desc(botProjects.updatedAt)),
    db
      .select({
        poolId: playerRatings.poolId,
        rating: playerRatings.rating,
        matchesPlayed: playerRatings.matchesPlayed,
        wins: playerRatings.wins,
      })
      .from(playerRatings)
      .where(eq(playerRatings.userId, u.id)),
    db
      .select({
        id: matches.id,
        mode: matches.mode,
        botName: matches.botName,
        opponentLabel: matches.opponentLabel,
        winner: matches.winner,
        scoreA: matches.scoreA,
        scoreB: matches.scoreB,
        eloDelta: matches.eloDelta,
        eloAfter: matches.eloAfter,
      })
      .from(matches)
      .where(eq(matches.userId, u.id))
      .orderBy(desc(matches.createdAt))
      .limit(5),
  ]);

  const botLive = ratings.find((r) => r.poolId === "bot:gridpulse:live");
  const totalRankedMatches = ratings.reduce((sum, r) => sum + r.matchesPlayed, 0);
  const totalRankedWins = ratings.reduce((sum, r) => sum + r.wins, 0);
  const winRate =
    totalRankedMatches > 0
      ? Math.round((totalRankedWins / totalRankedMatches) * 100)
      : null;

  const botRatingVal = botLive?.rating ?? RATING_CONFIG.initialRating;
  const botMatchesPlayed = botLive?.matchesPlayed ?? 0;

  return (
    <DashboardClient
      user={{
        handle: u.handle,
        email: u.email,
        primaryLanguage: u.primaryLanguage ?? "python",
        planTier: u.planTier ?? "FREE",
      }}
      starterBot={bots[0] ?? null}
      botCount={bots.length}
      stats={{
        matchesPlayed: totalRankedMatches,
        winRate,
        botRating: botRatingVal,
        botMatchesPlayed,
        botTier: getRankTier(botRatingVal, botMatchesPlayed),
      }}
      recentMatches={recentMatchRows}
    />
  );
}
