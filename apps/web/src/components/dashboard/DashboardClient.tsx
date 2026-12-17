"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Calendar,
  CheckCircle2,
  Circle,
  Code2,
  GraduationCap,
  LineChart,
  PlayCircle,
  Trophy,
} from "lucide-react";
import { AppShell } from "@/components/shell/AppShell";

interface DashboardClientProps {
  user: {
    handle: string;
    email: string;
    primaryLanguage: string;
    planTier: string;
  };
  starterBot: {
    id: string;
    name: string;
    language: string;
    gameSlug: string;
  } | null;
  botCount: number;
  stats: {
    matchesPlayed: number;
    winRate: number | null;
    botRating: number;
    botMatchesPlayed: number;
    botTier: string;
  };
  recentMatches: Array<{
    id: string;
    mode: string;
    botName: string;
    opponentLabel: string;
    winner: string;
    scoreA: number;
    scoreB: number;
    eloDelta: number;
    eloAfter: number;
  }>;
}

export function DashboardClient({
  user,
  starterBot,
  botCount,
  stats,
  recentMatches,
}: DashboardClientProps) {
  const milestones = [
    { label: "Create your Arena identity", done: true, href: "/dashboard" },
    { label: "Complete your first coding practice problem", done: false, href: "/studio" },
    { label: "Build and test your first autonomous bot", done: botCount > 0, href: starterBot ? `/studio/gridpulse/${starterBot.id}` : "/studio" },
    { label: "Complete your first competitive match", done: recentMatches.length > 0 || stats.matchesPlayed > 0, href: "/arena" },
  ];
  const completedCount = milestones.filter((m) => m.done).length;
  const pct = Math.round((completedCount / milestones.length) * 100);

  return (
    <AppShell sectionLabel="Overview" user={user}>
      {/* Welcome & Player Identity */}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11.5px] font-bold uppercase tracking-widest text-[#F97316]">
            Season 01 / Overview
          </div>
          <h1 className="mt-1 font-display text-[32px] font-bold tracking-tight text-[#111111] sm:text-[38px]">
            {stats.matchesPlayed > 0
              ? `Welcome back, @${user.handle}.`
              : `Welcome to CodeArena, @${user.handle}.`}
          </h1>
          <p className="mt-1 max-w-[640px] text-[15px] text-[#3F3F46]">
            Your competitive programming headquarters. Practice in Studio,
            compete in Arena, and earn independent ratings on the Ladder.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-[#E5E5E0] bg-white px-4 py-2.5 font-mono text-[12px]">
          <span className="font-bold text-[#D97706]">LVL 1</span>
          <span className="text-[#E5E5E0]">|</span>
          <span className="text-[#52525B]">100 XP · {user.planTier}</span>
        </div>
      </section>

      {/* Getting Started 4-Milestone Card */}
      <section className="mt-6 rounded-2xl border border-[#E5E5E0] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-[19px] font-bold text-[#111111]">
              Getting Started
            </h2>
            <p className="text-[13px] text-[#52525B]">
              Complete these milestones to unlock your full competitive dashboard.
            </p>
          </div>
          <span className="rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 font-mono text-[11.5px] font-semibold text-[#059669]">
            {completedCount} of {milestones.length} milestones completed
          </span>
        </div>

        <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-[#EFECE6]">
          <div
            className="h-full rounded-full bg-[#10B981] transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {milestones.map((m) => (
            <Link
              key={m.label}
              href={m.href}
              className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-[13px] transition-colors ${
                m.done
                  ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]"
                  : "border-[#E5E5E0] bg-[#FAF9F6] text-[#3F3F46] hover:border-[#F97316]/60 hover:bg-white"
              }`}
            >
              {m.done ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
              ) : (
                <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#A1A1AA]" />
              )}
              <span className="font-medium">{m.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Two Equal Competitive Pillars */}
      <section className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Coding Duels Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#E5E5E0] bg-white p-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FED7AA] bg-[#FFF7ED] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase text-[#EA580C]">
                <Code2 className="h-3.5 w-3.5" />
                Coding Duels
              </span>
              <span className="font-mono text-[11px] font-semibold text-[#71717A]">
                UNRANKED · 0/5 PLACEMENTS
              </span>
            </div>

            <h2 className="mt-3.5 font-display text-[26px] font-bold text-[#111111]">
              Outcode your opponent.
            </h2>
            <p className="mt-1 text-[14px] text-[#3F3F46]">
              Compete against other programmers in real-time algorithmic
              challenges. First fully accepted solution wins.
            </p>

            {/* Miniature Editor Visual */}
            <div className="mt-4 overflow-hidden rounded-xl border border-[#E5E5E0] bg-[#141416] font-mono text-[12px] text-[#E4E4E7]">
              <div className="flex items-center justify-between border-b border-white/10 bg-[#1C1C1F] px-3.5 py-2 text-[11px] text-[#A1A1AA]">
                <span>shortest_path.py</span>
                <span className="text-[#10B981]">● 12/12 sample tests</span>
              </div>
              <pre className="p-3.5 leading-relaxed">
                <code>{`def shortest_path(grid, start, goal):
  q = deque([(start[0], start[1], 0)])
  visited = {start}  # O(N*M) BFS`}</code>
              </pre>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <Link
              href="/arena/duels"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#F97316] px-5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#EA580C]"
            >
              Find a Duel
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/studio/problems"
              className="inline-flex h-10 items-center rounded-xl border border-[#E5E5E0] bg-white px-4 text-[13.5px] font-semibold text-[#111111] transition-colors hover:bg-[#FAF9F6]"
            >
              Practice
            </Link>
          </div>
        </div>

        {/* Bot Battles Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#E5E5E0] bg-white p-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase text-[#2563EB]">
                <Bot className="h-3.5 w-3.5" />
                Bot Battles · GridPulse
              </span>
              <span className="font-mono text-[11px] font-semibold text-[#71717A]">
                {stats.botTier === "Unranked"
                  ? `UNRANKED · ${stats.botMatchesPlayed}/5 PLACEMENTS`
                  : `${stats.botRating} ELO · ${stats.botTier.toUpperCase()}`}
              </span>
            </div>

            <h2 className="mt-3.5 font-display text-[26px] font-bold text-[#111111]">
              Let your code fight.
            </h2>
            <p className="mt-1 text-[14px] text-[#3F3F46]">
              Build autonomous bots in {user.primaryLanguage} and compete inside
              deterministic GridPulse arenas on identical 100ms budgets.
            </p>

            {/* Miniature GridPulse Visual */}
            <div className="mt-4 flex items-center justify-between gap-4 rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] p-3.5">
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: 28 }).map((_, i) => {
                  const isA = [0, 1, 2, 7, 8, 9, 14, 15].includes(i);
                  const isB = [12, 13, 19, 20, 25, 26, 27].includes(i);
                  const isOrb = i === 10 || i === 17;
                  return (
                    <div
                      key={i}
                      className={`flex h-4 w-4 items-center justify-center rounded-[3px] border ${
                        isA
                          ? "border-[#F97316]/50 bg-[#F97316]/25"
                          : isB
                            ? "border-[#2563EB]/50 bg-[#2563EB]/20"
                            : "border-[#E5E5E0] bg-white"
                      }`}
                    >
                      {isOrb && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="flex-1 text-right font-mono text-[11.5px]">
                <div className="font-bold text-[#111111]">
                  {starterBot ? starterBot.name : "No bot yet"}
                </div>
                <div className="mt-0.5 text-[#71717A]">
                  {starterBot
                    ? `${starterBot.language} · Draft v1 ready`
                    : "Create a starter bot in Studio"}
                </div>
                <div className="mt-1 text-[#059669]">● 15×15 · 150 ticks</div>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <Link
              href="/arena/battles"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#111111] px-5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#27272A]"
            >
              Enter Battle
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={starterBot ? `/studio/gridpulse/${starterBot.id}` : "/studio"}
              className="inline-flex h-10 items-center rounded-xl border border-[#E5E5E0] bg-white px-4 text-[13.5px] font-semibold text-[#111111] transition-colors hover:bg-[#FAF9F6]"
            >
              My Bots
            </Link>
          </div>
        </div>
      </section>

      {/* 4-Card Personal Statistics Row */}
      <section className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-5">
          <div className="font-mono text-[11px] uppercase text-[#71717A]">
            Matches Played
          </div>
          <div className="mt-1.5 font-display text-[28px] font-bold">
            {stats.matchesPlayed}
          </div>
          <div className="text-[12px] text-[#71717A]">Season 01 ranked</div>
        </div>
        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-5">
          <div className="font-mono text-[11px] uppercase text-[#71717A]">
            Win Rate
          </div>
          <div className="mt-1.5 font-display text-[28px] font-bold">
            {stats.winRate !== null ? `${stats.winRate}%` : "—"}
          </div>
          <div className="text-[12px] text-[#71717A]">
            {stats.winRate !== null ? "Across ranked pools" : "Not yet established"}
          </div>
        </div>
        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-5">
          <div className="font-mono text-[11px] uppercase text-[#71717A]">
            Problems Solved
          </div>
          <div className="mt-1.5 font-display text-[28px] font-bold">0</div>
          <div className="text-[12px] text-[#71717A]">Distinct practice problems</div>
        </div>
        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-5">
          <div className="font-mono text-[11px] uppercase text-[#71717A]">
            Active Bots
          </div>
          <div className="mt-1.5 font-display text-[28px] font-bold">
            {botCount}
          </div>
          <div className="text-[12px] text-[#71717A]">GridPulse workspace</div>
        </div>
      </section>

      {/* Rating Progression / Recent Matches + Continue Working (7/5 Split) */}
      <section className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[19px] font-bold">
              {recentMatches.length > 0
                ? "Recent Competitive Matches"
                : "Competitive Performance"}
            </h2>
            <Link
              href="/leaderboard"
              className="font-mono text-[12px] font-semibold text-[#2563EB] hover:underline"
            >
              View Ladder &rarr;
            </Link>
          </div>
          {recentMatches.length > 0 ? (
            <div className="mt-4 divide-y divide-[#EFECE6] rounded-xl border border-[#E5E5E0]">
              {recentMatches.map((m) => (
                <div
                  key={m.id}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-[13px]"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-bold ${
                        m.winner === "A"
                          ? "bg-[#ECFDF5] text-[#059669]"
                          : m.winner === "B"
                            ? "bg-[#FFF1F2] text-[#E11D48]"
                            : "bg-[#EFECE6] text-[#52525B]"
                      }`}
                    >
                      {m.winner === "A" ? "WIN" : m.winner === "B" ? "LOSS" : "DRAW"}
                    </span>
                    <div>
                      <strong className="text-[#111111]">{m.botName}</strong>
                      <span className="mx-1.5 text-[#A1A1AA]">vs</span>
                      <span className="text-[#52525B]">{m.opponentLabel}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 font-mono text-[12px]">
                    <span>
                      <strong className="text-[#F97316]">{m.scoreA}</strong>–
                      <strong className="text-[#2563EB]">{m.scoreB}</strong>
                    </span>
                    {m.mode === "ranked" ? (
                      <span
                        className={
                          m.eloDelta >= 0
                            ? "font-semibold text-[#059669]"
                            : "font-semibold text-[#E11D48]"
                        }
                      >
                        {m.eloDelta >= 0 ? `+${m.eloDelta}` : m.eloDelta} ELO
                      </span>
                    ) : (
                      <span className="text-[#71717A] capitalize">{m.mode}</span>
                    )}
                    <Link
                      href={`/replays/${m.id}`}
                      className="font-semibold text-[#2563EB] hover:underline"
                    >
                      Replay
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-[#E5E5E0] bg-[#FAF9F6] px-6 py-10 text-center">
              <LineChart className="h-8 w-8 text-[#A1A1AA]" />
              <h3 className="mt-3 font-display text-[16px] font-bold text-[#111111]">
                Your competitive history starts with your first match.
              </h3>
              <p className="mt-1 max-w-[380px] text-[13px] text-[#52525B]">
                Complete ranked Coding Duels or GridPulse battles to chart your
                dual-series ELO progression over time.
              </p>
              <Link
                href="/arena"
                className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#111111] px-4 text-[12.5px] font-semibold text-white hover:bg-[#27272A]"
              >
                <PlayCircle className="h-4 w-4" />
                Enter Arena
              </Link>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[19px] font-bold">
              Continue Working
            </h2>
            <Link
              href="/studio"
              className="font-mono text-[12px] font-semibold text-[#2563EB] hover:underline"
            >
              Open Studio &rarr;
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {starterBot && (
              <Link
                href={`/studio/gridpulse/${starterBot.id}`}
                className="block rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] p-4 transition-colors hover:border-[#F97316]/60 hover:bg-white"
              >
                <div className="flex items-center justify-between">
                  <strong className="font-display text-[15px] text-[#111111]">
                    {starterBot.name}
                  </strong>
                  <span className="rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#2563EB]">
                    Draft v1
                  </span>
                </div>
                <div className="mt-1 font-mono text-[11.5px] text-[#71717A]">
                  GridPulse &middot; {starterBot.language} &middot; Ready to validate
                </div>
              </Link>
            )}

            <Link
              href="/studio/problems/shortest-path-grid"
              className="block rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] p-4 transition-colors hover:border-[#F97316]/60 hover:bg-white"
            >
              <div className="flex items-center justify-between">
                <strong className="font-display text-[15px] text-[#111111]">
                  Shortest Path in a Grid
                </strong>
                <span className="rounded-full border border-[#FED7AA] bg-[#FFF7ED] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#EA580C]">
                  Recommended
                </span>
              </div>
              <div className="mt-1 font-mono text-[11.5px] text-[#71717A]">
                Medium &middot; Graph Theory &middot; {user.primaryLanguage}
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Upcoming Competitions & School/Org Leagues */}
      <section className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#E5E5E0] bg-white p-5">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-[#F97316]">
              <Trophy className="h-3.5 w-3.5" />
              Season 01 Open Cup
            </div>
            <h3 className="mt-1 font-display text-[17px] font-bold">
              GridPulse Genesis Championship
            </h3>
            <p className="mt-0.5 text-[13px] text-[#52525B]">
              Open to all Free, Pro &amp; Creator competitors — identical 100ms rules.
            </p>
          </div>
          <Link
            href="/leaderboard"
            className="shrink-0 rounded-lg border border-[#E5E5E0] bg-[#FAF9F6] px-3.5 py-2 text-[12.5px] font-semibold text-[#111111] hover:bg-[#EFECE6]"
          >
            Standings
          </Link>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#E5E5E0] bg-white p-5">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-[#2563EB]">
              <GraduationCap className="h-3.5 w-3.5" />
              Organization &amp; Campus League
            </div>
            <h3 className="mt-1 font-display text-[17px] font-bold">
              Host a School or Bootcamp Cup
            </h3>
            <p className="mt-0.5 text-[13px] text-[#52525B]">
              Private arenas, brackets, and CSV grading powered by Better Auth Orgs.
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#E5E5E0] bg-[#FAF9F6] px-3 py-2 font-mono text-[11px] font-semibold text-[#52525B]">
            <Calendar className="h-3.5 w-3.5" />
            B2B Ready
          </span>
        </div>
      </section>
    </AppShell>
  );
}
