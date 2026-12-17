import React from "react";
import Link from "next/link";
import { ArrowLeft, Bot } from "lucide-react";
import { db, botProjects, playerRatings, matches, eq, and, desc } from "@codearena/db";
import { getRankTier, RATING_CONFIG } from "@codearena/game-core";
import { requireOnboardedPlayer } from "@/lib/session";
import { AppShell } from "@/components/shell/AppShell";
import { ArenaBattleStage } from "@/components/arena/ArenaBattleStage";

export const dynamic = "force-dynamic";

export default async function ArenaBattlesPage() {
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
      .limit(12),
  ]);

  const ratingValue = botRating?.rating ?? RATING_CONFIG.initialRating;
  const matchesPlayed = botRating?.matchesPlayed ?? 0;

  return (
    <AppShell sectionLabel="Arena / Bot Battles" user={player}>
      <div className="mb-4 flex items-center justify-between">
        <Link
          href="/arena"
          className="inline-flex items-center gap-1.5 font-mono text-[12px] font-semibold text-[#52525B] hover:text-[#111111]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Arena
        </Link>
        <Link
          href="/studio/docs/gridpulse"
          className="font-mono text-[12px] font-semibold text-[#2563EB] hover:underline"
        >
          GridPulse API Docs &rarr;
        </Link>
      </div>

      {/* Header (A03 Bot Battle Configuration) */}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11.5px] font-bold uppercase tracking-widest text-[#2563EB]">
            Screen A03 &amp; A11 / Bot Battle Configuration &amp; Stage
          </div>
          <h1 className="mt-1 font-display text-[32px] font-bold tracking-tight text-[#111111]">
            GridPulse Bot Arena.
          </h1>
          <p className="mt-1 text-[14.5px] text-[#3F3F46]">
            Select your autonomous bot, lock its version, and compete on
            identical 100ms per-tick deterministic rules.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-1 font-mono text-[11.5px] font-semibold text-[#2563EB]">
          <Bot className="h-3.5 w-3.5" />
          15×15 Grid · 150 Ticks · 100ms Cap
        </span>
      </section>

      <ArenaBattleStage
        bots={bots}
        initialMatches={recentMatchRows.map((m) => ({
          ...m,
          createdAt: m.createdAt.toISOString(),
        }))}
        initialRating={{
          rating: ratingValue,
          matchesPlayed,
          tier: getRankTier(ratingValue, matchesPlayed),
        }}
      />
    </AppShell>
  );
}
