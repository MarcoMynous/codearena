import React from "react";
import Link from "next/link";
import { ArrowLeft, Award, Trophy } from "lucide-react";
import { db, playerRatings, eq } from "@codearena/db";
import { getRankTier, RATING_CONFIG } from "@codearena/game-core";
import { requireOnboardedPlayer } from "@/lib/session";
import { AppShell } from "@/components/shell/AppShell";

export const dynamic = "force-dynamic";

const RANK_TIERS = [
  { name: "Unranked", range: "< 5 placements", color: "#71717A", bg: "#F4F4F5" },
  { name: "Bronze", range: "< 1,000 ELO", color: "#B45309", bg: "#FEF3C7" },
  { name: "Silver", range: "1,000 – 1,299", color: "#475569", bg: "#F1F5F9" },
  { name: "Gold", range: "1,300 – 1,599", color: "#CA8A04", bg: "#FEF9C3" },
  { name: "Platinum", range: "1,600 – 1,899", color: "#0D9488", bg: "#CCFBF1" },
  { name: "Diamond", range: "1,900 – 2,199", color: "#2563EB", bg: "#DBEAFE" },
  { name: "Master", range: "2,200 – 2,699", color: "#7C3AED", bg: "#EDE9FE" },
  { name: "Grandmaster", range: "2,700 – 2,799", color: "#E11D48", bg: "#FFE4E6" },
  { name: "Legend", range: "2,800+ ELO", color: "#F97316", bg: "#FFEDD5" },
] as const;

export default async function LadderProgressionPage() {
  const player = await requireOnboardedPlayer();
  const ratings = await db
    .select()
    .from(playerRatings)
    .where(eq(playerRatings.userId, player.id));

  const botLive = ratings.find((r) => r.poolId === "bot:gridpulse:live");
  const duel = ratings.find((r) => r.poolId === "coding_duel:standard");

  const botTier = getRankTier(
    botLive?.rating ?? RATING_CONFIG.initialRating,
    botLive?.matchesPlayed ?? 0,
  );
  const duelTier = getRankTier(
    duel?.rating ?? RATING_CONFIG.initialRating,
    duel?.matchesPlayed ?? 0,
  );

  return (
    <AppShell sectionLabel="Ladder / Progression" user={player}>
      <div className="mb-4 flex items-center justify-between">
        <Link
          href="/leaderboard"
          className="inline-flex items-center gap-1.5 font-mono text-[12px] font-semibold text-[#52525B] hover:text-[#111111]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Ladder
        </Link>
        <Link
          href={`/u/${player.handle}`}
          className="font-mono text-[12px] font-semibold text-[#2563EB] hover:underline"
        >
          View Public Profile (@{player.handle}) &rarr;
        </Link>
      </div>

      <section>
        <div className="font-mono text-[11.5px] font-bold uppercase tracking-widest text-[#F97316]">
          Screen L03 / Rank Progression &amp; Hierarchy
        </div>
        <h1 className="mt-1 font-display text-[34px] font-bold tracking-tight text-[#111111]">
          Season 01 — Genesis Progression.
        </h1>
        <p className="mt-1 max-w-[660px] text-[15px] text-[#3F3F46]">
          Underlying skill ratings persist across 3-month seasons. Complete 5
          placement matches in any independent pool to unlock your tier emblem.
        </p>
      </section>

      {/* Current Pool Status */}
      <section className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-bold uppercase text-[#EA580C]">
              Coding Duels · Standard
            </span>
            <Trophy className="h-4 w-4 text-[#F97316]" />
          </div>
          <div className="mt-2 font-display text-[28px] font-bold">
            {duelTier} ·{" "}
            <span className="font-mono text-[22px]">
              {duel?.matchesPlayed ? duel.rating : "—"}
            </span>
          </div>
          <div className="mt-1 font-mono text-[12px] text-[#71717A]">
            {duel?.matchesPlayed ?? 0} matches played · Peak {duel?.peakRating ?? 1200}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] font-bold uppercase text-[#2563EB]">
              GridPulse · Live Ranked
            </span>
            <Award className="h-4 w-4 text-[#2563EB]" />
          </div>
          <div className="mt-2 font-display text-[28px] font-bold">
            {botTier} ·{" "}
            <span className="font-mono text-[22px]">
              {botLive?.matchesPlayed ? botLive.rating : "—"}
            </span>
          </div>
          <div className="mt-1 font-mono text-[12px] text-[#71717A]">
            {botLive?.matchesPlayed ?? 0} matches played · Peak{" "}
            {botLive?.peakRating ?? 1200}
          </div>
        </div>
      </section>

      {/* 9-Tier Authoritative Rank Hierarchy */}
      <section className="mt-7">
        <h2 className="font-display text-[20px] font-bold text-[#111111]">
          Official Rank Hierarchy
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {RANK_TIERS.map((t) => {
            const isActive = t.name === botTier || t.name === duelTier;
            return (
              <div
                key={t.name}
                className={`flex items-center gap-3.5 rounded-2xl border p-4 ${
                  isActive
                    ? "border-[#F97316] bg-[#FFF7ED]"
                    : "border-[#E5E5E0] bg-white"
                }`}
              >
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border"
                  style={{
                    backgroundColor: t.bg,
                    borderColor: `${t.color}44`,
                  }}
                >
                  <svg width="24" height="24" viewBox="0 0 28 28">
                    <polygon
                      points="14,2 25,10 20,25 8,25 3,10"
                      fill={`${t.color}33`}
                      stroke={t.color}
                      strokeWidth="1.75"
                    />
                  </svg>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <strong className="font-display text-[16px] text-[#111111]">
                      {t.name}
                    </strong>
                    {isActive && (
                      <span className="rounded-full bg-[#F97316] px-2 py-0.5 font-mono text-[9.5px] font-bold uppercase text-white">
                        Current
                      </span>
                    )}
                  </div>
                  <div className="font-mono text-[11.5px] text-[#71717A]">
                    {t.range}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </AppShell>
  );
}
