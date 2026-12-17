import React from "react";
import {
  db,
  botProjects,
  automatedLadderEntries,
  playerRatings,
  matches,
  user,
  eq,
  and,
  desc,
} from "@codearena/db";
import { RATING_CONFIG } from "@codearena/game-core";
import { requireOnboardedPlayer } from "@/lib/session";
import { AutomatedBotLadderClient } from "@/components/ladder/AutomatedBotLadderClient";

export const dynamic = "force-dynamic";

const AUTO_POOL_ID = "bot:gridpulse:automated";

export default async function AutomatedGridPulseLadderPage() {
  const player = await requireOnboardedPlayer();

  const [myBots, [myEntry], [myAutoRating], entriesWithUsers, autoRatings, myAutoMatches] =
    await Promise.all([
      db
        .select({
          id: botProjects.id,
          name: botProjects.name,
          language: botProjects.language,
          deployedVersionNumber: botProjects.deployedVersionNumber,
        })
        .from(botProjects)
        .where(eq(botProjects.userId, player.id))
        .orderBy(desc(botProjects.updatedAt)),
      db
        .select()
        .from(automatedLadderEntries)
        .where(
          and(
            eq(automatedLadderEntries.userId, player.id),
            eq(automatedLadderEntries.gameSlug, "gridpulse"),
          ),
        )
        .limit(1),
      db
        .select()
        .from(playerRatings)
        .where(
          and(
            eq(playerRatings.userId, player.id),
            eq(playerRatings.poolId, AUTO_POOL_ID),
          ),
        )
        .limit(1),
      db
        .select({
          entry: automatedLadderEntries,
          handle: user.handle,
        })
        .from(automatedLadderEntries)
        .innerJoin(user, eq(automatedLadderEntries.userId, user.id))
        .where(eq(automatedLadderEntries.gameSlug, "gridpulse"))
        .limit(50),
      db
        .select()
        .from(playerRatings)
        .where(eq(playerRatings.poolId, AUTO_POOL_ID))
        .limit(100),
      db
        .select({
          id: matches.id,
          botName: matches.botName,
          opponentLabel: matches.opponentLabel,
          winner: matches.winner,
          scoreA: matches.scoreA,
          scoreB: matches.scoreB,
          eloBefore: matches.eloBefore,
          eloAfter: matches.eloAfter,
          eloDelta: matches.eloDelta,
          seed: matches.seed,
        })
        .from(matches)
        .where(
          and(eq(matches.userId, player.id), eq(matches.poolId, AUTO_POOL_ID)),
        )
        .orderBy(desc(matches.createdAt))
        .limit(10),
    ]);

  const ratingByUser = new Map(autoRatings.map((r) => [r.userId, r]));

  const standings = entriesWithUsers
    .map(({ entry, handle }) => {
      const r = ratingByUser.get(entry.userId);
      return {
        userId: entry.userId,
        handle: handle ?? "player",
        botName: entry.botName,
        versionNumber: entry.versionNumber,
        status: entry.status,
        rating: r?.rating ?? RATING_CONFIG.initialRating,
        matchesPlayed: r?.matchesPlayed ?? 0,
        wins: r?.wins ?? 0,
        losses: r?.losses ?? 0,
        draws: r?.draws ?? 0,
      };
    })
    .sort((a, b) => b.rating - a.rating || b.wins - a.wins);

  return (
    <AutomatedBotLadderClient
      user={player}
      myBots={myBots}
      myEntry={
        myEntry
          ? {
              id: myEntry.id,
              botId: myEntry.botId,
              botName: myEntry.botName,
              language: myEntry.language,
              versionNumber: myEntry.versionNumber,
              status: myEntry.status,
              lastMatchAt: myEntry.lastMatchAt?.toISOString() ?? null,
            }
          : null
      }
      myAutoRating={{
        rating: myAutoRating?.rating ?? RATING_CONFIG.initialRating,
        peakRating: myAutoRating?.peakRating ?? RATING_CONFIG.initialRating,
        matchesPlayed: myAutoRating?.matchesPlayed ?? 0,
        wins: myAutoRating?.wins ?? 0,
        losses: myAutoRating?.losses ?? 0,
        draws: myAutoRating?.draws ?? 0,
      }}
      standings={standings}
      recentMatches={myAutoMatches}
    />
  );
}
