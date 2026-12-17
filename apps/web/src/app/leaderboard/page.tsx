import React from "react";
import { db, playerRatings, eq } from "@codearena/db";
import { getRankTier } from "@codearena/game-core";
import { requireOnboardedPlayer } from "@/lib/session";
import { AppShell } from "@/components/shell/AppShell";

export const dynamic = "force-dynamic";

const POOL_LABELS: Record<string, { title: string; badge: string }> = {
  "coding_duel:standard": { title: "Coding Duels (Standard)", badge: "DUELS" },
  "bot:gridpulse:live": { title: "GridPulse — Live Ranked", badge: "LIVE BOT" },
  "bot:gridpulse:automated": { title: "GridPulse — 24/7 Automated", badge: "AUTO BOT" },
};

export default async function LeaderboardPage() {
  const player = await requireOnboardedPlayer();
  const ratings = await db
    .select()
    .from(playerRatings)
    .where(eq(playerRatings.userId, player.id));

  return (
    <AppShell sectionLabel="Ladder" user={player}>
      <div>
        <div className="font-mono text-[11.5px] font-bold uppercase tracking-widest text-[#F97316]">
          Season 01 / Rankings
        </div>
        <h1 className="mt-1.5 font-display text-[34px] font-bold tracking-tight text-[#111111]">
          The Ladder.
        </h1>
        <p className="mt-1 text-[15px] text-[#3F3F46]">
          Independent competitive rating pools stored in Neon PostgreSQL — never
          pay-to-win.
        </p>
      </div>

      <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3">
        {ratings.map((r) => {
          const meta = POOL_LABELS[r.poolId] ?? {
            title: r.poolId,
            badge: "POOL",
          };
          const tier = getRankTier(r.rating, r.matchesPlayed);
          return (
            <div
              key={r.id}
              className="rounded-2xl border border-[#E5E5E0] bg-white p-6"
            >
              <span className="rounded-full border border-[#E5E5E0] bg-[#F7F6F3] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase text-[#3F3F46]">
                {meta.badge}
              </span>
              <h2 className="mt-3 font-display text-[19px] font-bold text-[#111111]">
                {meta.title}
              </h2>
              <div className="mt-3 flex items-baseline gap-2.5">
                <span className="font-display text-[32px] font-bold text-[#111111]">
                  {tier === "Unranked" ? "—" : r.rating}
                </span>
                <span className="font-mono text-[13px] font-semibold text-[#F97316]">
                  {tier}
                </span>
              </div>
              <p className="mt-2 font-mono text-[12px] text-[#71717A]">
                {r.matchesPlayed < 5
                  ? `Placements: ${r.matchesPlayed} / 5 completed`
                  : `${r.wins}W · ${r.losses}L · ${r.draws}D`}
              </p>
            </div>
          );
        })}
      </div>
    </AppShell>
  );
}
