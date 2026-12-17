"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Trophy } from "lucide-react";
import { getRankTier } from "@codearena/game-core";
import { AppShell } from "@/components/shell/AppShell";

interface PoolRating {
  poolId: string;
  rating: number;
  peakRating: number;
  matchesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
}

interface LadderHomeClientProps {
  user: {
    handle: string;
    planTier: string;
  };
  ratings: PoolRating[];
}

const PREVIEW_PODIUM = [
  { pos: "#2 GLOBAL", handle: "@bytehunter", country: "🇳🇬 Nigeria", tier: "Grandmaster", elo: "2,780", wr: "78.4% WR · 148 matches", first: false },
  { pos: "#1 GLOBAL · LEGEND", handle: "@algorithmist", country: "🇳🇬 Nigeria", tier: "Legend", elo: "2,840", wr: "82.1% WR · 162 matches", first: true },
  { pos: "#2 TIED", handle: "@kofi_graphs", country: "🇬🇭 Ghana", tier: "Grandmaster", elo: "2,780", wr: "76.9% WR · 134 matches", first: false },
];

const PREVIEW_ROWS = [
  { pos: "#4", handle: "@ada_dp", country: "🇳🇬", tier: "Master", elo: "2,690", matches: 118, wr: "74.6%", recent: "+18" },
  { pos: "#5", handle: "@dev_sami", country: "🇬🇧", tier: "Master", elo: "2,645", matches: 109, wr: "72.5%", recent: "-11" },
];

export function LadderHomeClient({ user, ratings }: LadderHomeClientProps) {
  const [botPoolMode, setBotPoolMode] = useState<"live" | "auto">("live");
  const [activeBoard, setActiveBoard] = useState<"duel" | "live" | "auto">("duel");
  const [scope, setScope] = useState("Global");

  const findPool = (id: string): PoolRating =>
    ratings.find((r) => r.poolId === id) ?? {
      poolId: id,
      rating: 1200,
      peakRating: 1200,
      matchesPlayed: 0,
      wins: 0,
      losses: 0,
      draws: 0,
    };

  const duelRating = findPool("coding_duel:standard");
  const botLive = findPool("bot:gridpulse:live");
  const botAuto = findPool("bot:gridpulse:automated");
  const activeBot = botPoolMode === "live" ? botLive : botAuto;

  const duelTier = getRankTier(duelRating.rating, duelRating.matchesPlayed);
  const botTier = getRankTier(activeBot.rating, activeBot.matchesPlayed);

  return (
    <AppShell sectionLabel="Ladder" user={user}>
      {/* Ladder Header */}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11.5px] font-bold uppercase tracking-widest text-[#F97316]">
            Season 01 / Rankings
          </div>
          <h1 className="mt-1 font-display text-[36px] font-bold tracking-tight text-[#111111]">
            The Ladder.
          </h1>
          <p className="mt-1 text-[15px] text-[#3F3F46]">
            Every algorithm. Every match. Every step forward. Independent
            ratings — never pay-to-win.
          </p>
        </div>
        <Link
          href="/arena"
          className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#111111] px-4 text-[13px] font-semibold text-white hover:bg-[#27272A]"
        >
          <Trophy className="h-4 w-4 text-[#F97316]" />
          Play Ranked Match
        </Link>
      </section>

      {/* Season 01 — Genesis Banner */}
      <section className="mt-6 flex flex-wrap items-center justify-between gap-5 rounded-2xl bg-[#111111] px-6 py-5 text-white">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-[#F97316]/20 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase text-[#FDBA74]">
              Season 01 · Genesis
            </span>
            <span className="font-mono text-[11.5px] text-[#A1A1AA]">
              3-Month Season &middot; Underlying ELO persists across seasons
            </span>
          </div>
          <h2 className="mt-1.5 font-display text-[20px] font-bold">
            Complete 5 placement matches in any pool to establish your rank tier.
          </h2>
        </div>
        <Link
          href="/arena"
          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#F97316] px-4 text-[13px] font-semibold text-white hover:bg-[#EA580C]"
        >
          Start Placements <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </section>

      {/* Two Equal Personal Standing Cards */}
      <section className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Coding Duels Standing */}
        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-6">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="rounded-full border border-[#FED7AA] bg-[#FFF7ED] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase text-[#EA580C]">
                Coding Duels · Standard
              </span>
              <p className="mt-1 text-[12px] text-[#71717A]">
                Independent algorithmic duel rating
              </p>
            </div>
            <span className="font-mono text-[11.5px] text-[#71717A]">
              K=32 · Scale 400
            </span>
          </div>

          <div className="mt-4 flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#E5E5E0] bg-[#F7F6F3]">
              <svg width="26" height="26" viewBox="0 0 28 28">
                <polygon
                  points="14,2 25,9 21,24 7,24 3,9"
                  fill="#E4E4E7"
                  stroke="#71717A"
                  strokeWidth="1.5"
                />
              </svg>
            </div>
            <div>
              <div className="flex items-baseline gap-2.5">
                <span className="font-display text-[30px] font-bold leading-none">
                  {duelTier === "Unranked" ? "—" : duelRating.rating}
                </span>
                <span className="font-display text-[17px] font-bold text-[#52525B]">
                  {duelTier}
                </span>
              </div>
              <div className="mt-1 font-mono text-[11.5px] text-[#71717A]">
                Placements: {duelRating.matchesPlayed} / 5 completed
              </div>
            </div>
          </div>

          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#EFECE6]">
            <div
              className="h-full rounded-full bg-[#F97316]"
              style={{
                width: `${Math.min(100, (duelRating.matchesPlayed / 5) * 100)}%`,
              }}
            />
          </div>
        </div>

        {/* GridPulse Bot Standing with Live / Automated Toggle */}
        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-6">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase text-[#2563EB]">
                GridPulse · Bot Battles
              </span>
              <p className="mt-1 text-[12px] text-[#71717A]">
                Live Ranked &amp; 24/7 Automated kept strictly separate
              </p>
            </div>
            <div className="inline-flex rounded-lg bg-[#EFECE6] p-0.5">
              <button
                type="button"
                onClick={() => setBotPoolMode("live")}
                className={`rounded-md px-2.5 py-1 text-[11.5px] font-semibold ${
                  botPoolMode === "live"
                    ? "bg-white text-[#111111] shadow-xs"
                    : "text-[#52525B]"
                }`}
              >
                Live Ranked
              </button>
              <button
                type="button"
                onClick={() => setBotPoolMode("auto")}
                className={`rounded-md px-2.5 py-1 text-[11.5px] font-semibold ${
                  botPoolMode === "auto"
                    ? "bg-white text-[#111111] shadow-xs"
                    : "text-[#52525B]"
                }`}
              >
                Automated
              </button>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#BFDBFE] bg-[#EFF6FF]">
              <svg width="26" height="26" viewBox="0 0 28 28">
                <polygon
                  points="14,2 25,11 14,26 3,11"
                  fill="#93C5FD"
                  stroke="#2563EB"
                  strokeWidth="1.5"
                />
              </svg>
            </div>
            <div>
              <div className="flex items-baseline gap-2.5">
                <span className="font-display text-[30px] font-bold leading-none">
                  {botTier === "Unranked" ? "—" : activeBot.rating}
                </span>
                <span className="font-display text-[17px] font-bold text-[#2563EB]">
                  {botTier}
                </span>
              </div>
              <div className="mt-1 font-mono text-[11.5px] text-[#71717A]">
                Placements: {activeBot.matchesPlayed} / 5 completed &middot; 1
                active slot (all tiers)
              </div>
            </div>
          </div>

          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#EFECE6]">
            <div
              className="h-full rounded-full bg-[#2563EB]"
              style={{
                width: `${Math.min(100, (activeBot.matchesPlayed / 5) * 100)}%`,
              }}
            />
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E5E0] bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-lg bg-[#EFECE6] p-0.5">
            {(
              [
                ["duel", "Coding Duels"],
                ["live", "GridPulse Live"],
                ["auto", "GridPulse Automated"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveBoard(id)}
                className={`rounded-md px-3 py-1 text-[12px] font-semibold ${
                  activeBoard === id
                    ? "bg-white text-[#111111] shadow-xs"
                    : "text-[#52525B]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <select
            aria-label="Leaderboard scope"
            value={scope}
            onChange={(e) => setScope(e.target.value)}
            className="h-8 rounded-lg border border-[#E5E5E0] bg-[#FAF9F6] px-2.5 text-[12px] font-semibold text-[#111111] outline-none"
          >
            <option value="Global">Scope: Global</option>
            <option value="NG">Scope: 🇳🇬 Nigeria (Self-Declared)</option>
            <option value="GH">Scope: 🇬🇭 Ghana</option>
            <option value="US">Scope: 🇺🇸 United States</option>
          </select>
        </div>

        <span className="font-mono text-[11px] text-[#71717A]">
          Preview Standings &middot; Standard Tie Ranking (#1, #2, #2, #4)
        </span>
      </section>

      {/* Top 3 Podium */}
      <section className="mt-5 grid grid-cols-1 items-end gap-4 md:grid-cols-3">
        {PREVIEW_PODIUM.map((p) => (
          <div
            key={p.handle}
            className={`rounded-2xl bg-white p-5 text-center ${
              p.first
                ? "border-[1.5px] border-[#F97316] py-6 shadow-[0_14px_32px_-12px_rgba(249,115,22,0.22)]"
                : "border border-[#E5E5E0]"
            }`}
          >
            <span
              className={`inline-block rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                p.first
                  ? "border-[#FED7AA] bg-[#FFF7ED] text-[#EA580C]"
                  : "border-[#E5E5E0] bg-[#EFECE6] text-[#3F3F46]"
              }`}
            >
              {p.pos}
            </span>
            <div className="mt-2 font-display text-[19px] font-bold">
              {p.handle}
            </div>
            <div className="font-mono text-[11.5px] text-[#71717A]">
              {p.country} &middot; {p.tier}
            </div>
            <div
              className={`mt-2.5 font-display text-[30px] font-bold ${
                p.first ? "text-[#EA580C]" : "text-[#111111]"
              }`}
            >
              {p.elo}
            </div>
            <div className="font-mono text-[11px] text-[#059669]">{p.wr}</div>
          </div>
        ))}
      </section>

      {/* Ranking Table + Pinned Player Row */}
      <section className="mt-5 overflow-hidden rounded-2xl border border-[#E5E5E0] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-[#E5E5E0] bg-[#FAF9F6] font-mono text-[10.5px] uppercase text-[#71717A]">
                <th className="px-4 py-3">Pos</th>
                <th className="px-4 py-3">Competitor</th>
                <th className="px-4 py-3">Tier</th>
                <th className="px-4 py-3">Rating</th>
                <th className="px-4 py-3">Matches</th>
                <th className="px-4 py-3">Win Rate</th>
                <th className="px-4 py-3">Recent</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6]">
              {PREVIEW_ROWS.map((row) => (
                <tr key={row.handle}>
                  <td className="px-4 py-3 font-mono font-bold">{row.pos}</td>
                  <td className="px-4 py-3 font-semibold">
                    {row.handle} <span className="ml-1">{row.country}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#2563EB]">
                      {row.tier}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono font-bold">{row.elo}</td>
                  <td className="px-4 py-3 font-mono">{row.matches}</td>
                  <td className="px-4 py-3 font-mono">{row.wr}</td>
                  <td
                    className={`px-4 py-3 font-mono font-semibold ${
                      row.recent.startsWith("+")
                        ? "text-[#059669]"
                        : "text-[#E11D48]"
                    }`}
                  >
                    {row.recent}
                  </td>
                </tr>
              ))}
              {/* Pinned Current User Row */}
              <tr className="bg-[#FFF7ED] font-semibold">
                <td className="px-4 py-3 font-mono text-[#EA580C]">—</td>
                <td className="px-4 py-3 text-[#111111]">
                  @{user.handle} (You)
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full border border-[#E5E5E0] bg-white px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#52525B]">
                    {duelTier}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono">—</td>
                <td className="px-4 py-3 font-mono">
                  {duelRating.matchesPlayed} / 5
                </td>
                <td className="px-4 py-3 font-mono text-[#71717A]">—</td>
                <td className="px-4 py-3 font-mono text-[11.5px] text-[#EA580C]">
                  Unranked
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}
