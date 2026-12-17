"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Bot,
  Code2,
  Loader2,
  Plus,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/shell/AppShell";

interface StudioHomeClientProps {
  user: {
    handle: string;
    planTier: string;
    primaryLanguage: string;
  };
  bots: Array<{
    id: string;
    name: string;
    language: string;
    gameSlug: string;
    deployedVersionNumber: number | null;
  }>;
}

const RECOMMENDED_PROBLEMS = [
  { slug: "two-sum-indices", title: "Two Sum Indices", topic: "Hash Maps", difficulty: "Easy", badge: "bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]" },
  { slug: "valid-bracket-sequence", title: "Valid Bracket Sequence", topic: "Stacks", difficulty: "Easy", badge: "bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]" },
  { slug: "shortest-path-grid", title: "Shortest Path in a Grid", topic: "Graph Theory (BFS)", difficulty: "Medium", badge: "bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]" },
  { slug: "max-energy-window", title: "Max Energy Subarray", topic: "Sliding Window", difficulty: "Medium", badge: "bg-[#FFFBEB] text-[#D97706] border-[#FDE68A]" },
];

export function StudioHomeClient({ user, bots }: StudioHomeClientProps) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createErr, setCreateErr] = useState<string | null>(null);

  const handleCreateBot = async () => {
    setCreating(true);
    setCreateErr(null);
    try {
      const res = await fetch("/api/studio/bots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: `GridBot ${bots.length + 1}`,
          language: "javascript",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCreateErr(data.error || "Could not create bot.");
      } else {
        router.push(`/studio/gridpulse/${data.id}`);
      }
    } finally {
      setCreating(false);
    }
  };

  return (
    <AppShell sectionLabel="Studio" user={user}>
      {/* Editorial Header */}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11.5px] font-bold uppercase tracking-widest text-[#F97316]">
            Workspace / Develop
          </div>
          <h1 className="mt-1 font-display text-[36px] font-bold tracking-tight text-[#111111]">
            The Studio.
          </h1>
          <p className="mt-1 text-[15px] text-[#3F3F46]">
            A space to experiment, improve, and build your next strategy — Learn
            &rarr; Develop &rarr; Test &rarr; Compete.
          </p>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#111111] px-4 text-[13.5px] font-semibold text-white hover:bg-[#27272A]"
          >
            <Plus className="h-4 w-4" />
            New Project
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-12 z-30 w-64 rounded-xl border border-[#E5E5E0] bg-white p-1.5 shadow-xl">
              <Link
                href="/studio/problems"
                onClick={() => setMenuOpen(false)}
                className="block rounded-lg px-3 py-2 text-[13px] font-semibold text-[#111111] hover:bg-[#F7F6F3]"
              >
                Solve a Programming Problem
                <span className="block text-[11.5px] font-normal text-[#71717A]">
                  Curated algorithmic practice library
                </span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  void handleCreateBot();
                }}
                className="block w-full rounded-lg px-3 py-2 text-left text-[13px] font-semibold text-[#111111] hover:bg-[#F7F6F3]"
              >
                Create an Autonomous Bot
                <span className="block text-[11.5px] font-normal text-[#71717A]">
                  GridPulse JavaScript starter in Monaco
                </span>
              </button>
              <Link
                href="/courses"
                onClick={() => setMenuOpen(false)}
                className="block rounded-lg px-3 py-2 text-[13px] font-semibold text-[#111111] hover:bg-[#F7F6F3]"
              >
                Interactive Courses &amp; Tracks
                <span className="block text-[11.5px] font-normal text-[#71717A]">
                  Guided bot missions &amp; verifiable certificates
                </span>
              </Link>
              <Link
                href="/studio/docs/gridpulse"
                onClick={() => setMenuOpen(false)}
                className="block rounded-lg px-3 py-2 text-[13px] font-semibold text-[#111111] hover:bg-[#F7F6F3]"
              >
                GridPulse API Documentation
                <span className="block text-[11.5px] font-normal text-[#71717A]">
                  State schema, actions &amp; 100ms rules
                </span>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Two Equal Primary Experience Cards */}
      <section className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Problem Solving */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#E5E5E0] bg-white p-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FED7AA] bg-[#FFF7ED] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase text-[#EA580C]">
                <Code2 className="h-3.5 w-3.5" />
                Coding Duels Prep
              </span>
              <span className="font-mono text-[11.5px] text-[#71717A]">
                Curated Problem Library
              </span>
            </div>
            <h2 className="mt-3.5 font-display text-[24px] font-bold">
              Problem Solving
            </h2>
            <p className="mt-1 text-[14px] text-[#3F3F46]">
              Sharpen algorithmic thinking with curated challenges, 4-level
              progressive hints, and deterministic practice judging.
            </p>
            <div className="mt-4 overflow-hidden rounded-xl bg-[#141416] font-mono text-[12px] text-[#E4E4E7]">
              <div className="flex justify-between border-b border-white/10 bg-[#1C1C1F] px-3.5 py-2 text-[11px] text-[#A1A1AA]">
                <span>shortest_path_grid.py</span>
                <span className="text-[#10B981]">● 12/12 Tests Passed · 42ms</span>
              </div>
              <pre className="p-3.5 leading-relaxed">
                <code>{`from collections import deque
def shortest_path(grid, start, goal):
  q = deque([(start[0], start[1], 0)])
  visited = {start}`}</code>
              </pre>
            </div>
          </div>
          <div className="mt-5 flex gap-2.5">
            <Link
              href="/studio/problems"
              className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#F97316] text-[13.5px] font-semibold text-white hover:bg-[#EA580C]"
            >
              Explore Problems <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/arena/duels"
              className="inline-flex h-10 items-center rounded-xl border border-[#E5E5E0] bg-white px-4 text-[13.5px] font-semibold hover:bg-[#FAF9F6]"
            >
              Enter Duel
            </Link>
          </div>
        </div>

        {/* Bot Development */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#E5E5E0] bg-white p-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase text-[#2563EB]">
                <Bot className="h-3.5 w-3.5" />
                Autonomous Arenas
              </span>
              <span className="font-mono text-[11.5px] text-[#71717A]">
                GridPulse · 100ms Tick Cap
              </span>
            </div>
            <h2 className="mt-3.5 font-display text-[24px] font-bold">
              Bot Development
            </h2>
            <p className="mt-1 text-[14px] text-[#3F3F46]">
              Build autonomous algorithms in Python, JS, or TS, run seeded
              simulations, inspect tick-by-tick state, and deploy versions.
            </p>
            <div className="mt-4 flex items-center justify-between gap-4 rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] p-3.5">
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: 28 }).map((_, i) => {
                  const isA = [0, 1, 2, 7, 8, 9, 14].includes(i);
                  const isB = [13, 19, 20, 25, 26, 27].includes(i);
                  const isWall = i === 10 || i === 17;
                  return (
                    <div
                      key={i}
                      className={`h-4 w-4 rounded-[3px] border ${
                        isWall
                          ? "border-[#27272A] bg-[#3F3F46]"
                          : isA
                            ? "border-[#F97316]/50 bg-[#F97316]/25"
                            : isB
                              ? "border-[#2563EB]/50 bg-[#2563EB]/20"
                              : "border-[#E5E5E0] bg-white"
                      }`}
                    />
                  );
                })}
              </div>
              <div className="flex-1 text-right font-mono text-[11.5px]">
                <div className="font-bold text-[#111111]">
                  {bots.length} saved bot{bots.length === 1 ? "" : "s"}
                </div>
                <div className="mt-0.5 text-[#71717A]">
                  Drafts never overwrite ranked versions
                </div>
                <div className="mt-1 text-[#059669]">● Deterministic Seed #482910</div>
              </div>
            </div>
          </div>
          <div className="mt-5 flex gap-2.5">
            <a
              href="#my-bots"
              className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#111111] text-[13.5px] font-semibold text-white hover:bg-[#27272A]"
            >
              My Bots ({bots.length}) <ArrowRight className="h-4 w-4" />
            </a>
            <Link
              href="/arena/battles"
              className="inline-flex h-10 items-center rounded-xl border border-[#E5E5E0] bg-white px-4 text-[13.5px] font-semibold hover:bg-[#FAF9F6]"
            >
              Bot Arena
            </Link>
          </div>
        </div>
      </section>

      {/* My Autonomous Bots (Real Neon Data) */}
      <section id="my-bots" className="mt-7">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-[20px] font-bold">
            My Autonomous Bots
          </h2>
          <div className="flex items-center gap-3">
            <span className="font-mono text-[11.5px] text-[#71717A]">
              {bots.length} / {user.planTier === "FREE" ? 3 : 30} SAVED SLOTS
            </span>
            <button
              type="button"
              onClick={handleCreateBot}
              disabled={creating}
              className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#F97316] px-3 text-[12px] font-semibold text-white hover:bg-[#EA580C] disabled:opacity-60"
            >
              {creating ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
              New JS Bot
            </button>
          </div>
        </div>
        {createErr && (
          <p className="mb-3 text-[12.5px] font-medium text-[#E11D48]">{createErr}</p>
        )}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {bots.map((bot) => (
            <Link
              key={bot.id}
              href={`/studio/gridpulse/${bot.id}`}
              className="flex flex-col justify-between rounded-2xl border border-[#E5E5E0] bg-white p-5 transition-colors hover:border-[#F97316]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#2563EB]">
                    {bot.gameSlug}
                  </span>
                  <span className="font-mono text-[11px] text-[#71717A]">
                    {bot.language}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-[18px] font-bold text-[#111111]">
                  {bot.name}
                </h3>
                <div className="mt-1 font-mono text-[11.5px] text-[#EA580C]">
                  Draft v1 &middot;{" "}
                  {bot.deployedVersionNumber
                    ? `Deployed v${bot.deployedVersionNumber}`
                    : "Not deployed yet"}
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[#EFECE6] pt-3 text-[12.5px]">
                <span className="text-[#71717A]">GridPulse v1.0</span>
                <span className="inline-flex items-center gap-1 font-mono font-semibold text-[#111111]">
                  Open IDE <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Recommended Problems + Practice Progress */}
      <section
        id="recommended-problems"
        className="mt-7 grid grid-cols-1 gap-5 lg:grid-cols-12"
      >
        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-6 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-[19px] font-bold">
              Recommended Problems
            </h2>
            <span className="font-mono text-[11px] text-[#71717A]">
              CURATED CATALOG
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#E5E5E0] font-mono text-[10.5px] uppercase text-[#71717A]">
                  <th className="py-2 pr-3">Problem</th>
                  <th className="py-2 pr-3">Topic</th>
                  <th className="py-2">Difficulty</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6]">
                {RECOMMENDED_PROBLEMS.map((p) => (
                  <tr key={p.slug} className="hover:bg-[#FAF9F6]">
                    <td className="py-3 pr-3 font-semibold text-[#111111]">
                      <Link
                        href={`/studio/problems/${p.slug}`}
                        className="hover:text-[#F97316] hover:underline"
                      >
                        {p.title}
                      </Link>
                    </td>
                    <td className="py-3 pr-3 text-[#52525B]">{p.topic}</td>
                    <td className="py-3">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${p.badge}`}
                      >
                        {p.difficulty}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[19px] font-bold">
              Practice Progress
            </h2>
            <span className="font-mono text-[10.5px] text-[#71717A]">
              SEPARATE FROM ELO
            </span>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] p-3">
              <div className="font-display text-[24px] font-bold">0</div>
              <div className="text-[11px] text-[#71717A]">Distinct Solved</div>
            </div>
            <div className="rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] p-3">
              <div className="font-display text-[24px] font-bold text-[#F97316]">
                1d
              </div>
              <div className="text-[11px] text-[#71717A]">Practice Streak</div>
            </div>
            <div className="rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] p-3">
              <div className="font-display text-[24px] font-bold text-[#2563EB]">
                0
              </div>
              <div className="text-[11px] text-[#71717A]">Topics Explored</div>
            </div>
          </div>
          <p className="mt-4 text-[12.5px] text-[#52525B]">
            Practice submissions never alter ranked ELO. Solving the same
            problem twice never inflates your distinct solved count.
          </p>
        </div>
      </section>

      {/* CodeArena Intelligence + GridPulse Documentation Strip */}
      <section className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="flex flex-col justify-between rounded-2xl bg-[#111111] p-6 text-white">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F97316]/20 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase text-[#FDBA74]">
              <Sparkles className="h-3.5 w-3.5" />
              CodeArena Intelligence
            </span>
            <h3 className="mt-3 font-display text-[21px] font-bold">
              Progressive hints first. Full explanations when you ask.
            </h3>
            <p className="mt-1.5 text-[13.5px] text-[#A1A1AA]">
              Debug practice solutions and analyze recorded GridPulse tick
              decisions. Automatically disabled during ranked Coding Duels.
            </p>
          </div>
          <div className="mt-4 font-mono text-[11.5px] text-[#D4D4D8]">
            Free: 3 summary reviews/mo &middot; Pro (₦8,000/mo): 30 deep reviews/mo
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[#E5E5E0] bg-white p-6">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5E0] bg-[#EFECE6] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase text-[#3F3F46]">
              <BookOpen className="h-3.5 w-3.5" />
              Game Documentation · Free
            </span>
            <h3 className="mt-3 font-display text-[21px] font-bold text-[#111111]">
              GridPulse API &amp; Bot Engineering Guide
            </h3>
            <p className="mt-1.5 text-[13.5px] text-[#3F3F46]">
              15×15 symmetric board, 150 ticks, MOVE (0), DASH (2), PULSE (3),
              WAIT (+1 energy, cap 6), and hard 100ms per-tick sandbox timeout.
            </p>
          </div>
          <div className="mt-4 font-mono text-[11.5px] text-[#059669]">
            ● Always free for every player tier
          </div>
        </div>
      </section>
    </AppShell>
  );
}
