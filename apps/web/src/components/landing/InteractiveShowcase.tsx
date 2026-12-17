"use client";

import React, { useState } from "react";
import { GridPulseCanvas } from "./GridPulseCanvas";

interface ShowcaseTab {
  title: string;
  badge: string;
  badgeClass: string;
  desc: string;
  file: string;
  code: string;
}

const TABS: ShowcaseTab[] = [
  {
    title: "1v1 Autonomous Arena",
    badge: "LIVE",
    badgeClass: "bg-[#FFF7ED] text-[#EA580C] border-[#FED7AA]",
    desc: "Head-to-head real-time bot duels on deterministic symmetric 15×15 grids.",
    file: "bot.py",
    code: `def decide(state):
  me = state["self"]
  orb = nearest_orb(state)

  if me["energy"] >= 3:
    return "PULSE"
  if orb:
    return step_toward(me, orb)
  return "MOVE_E"`,
  },
  {
    title: "Coding Duels (1v1)",
    badge: "SPEED",
    badgeClass: "bg-[#EFECE6] text-[#111111] border-[#E5E5E0]",
    desc: "Solve the same algorithmic challenge head-to-head with live test progress.",
    file: "solution.py",
    code: `from collections import deque

def shortest_path(grid, start, goal):
  q = deque([(start[0], start[1], 0)])
  visited = {start}
  while q:
    r, c, d = q.popleft()
    if (r, c) == goal:
      return d`,
  },
  {
    title: "24/7 Automated Ladder",
    badge: "RANKED",
    badgeClass: "bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]",
    desc: "Deploy once and let your validated bot battle ELO-matched rivals around the clock.",
    file: "ladder.ts",
    code: `export function decide(state: GameState) {
  const { self, opponents } = state;
  if (self.energy >= 2 && canIntercept(opponents)) {
    return "DASH_E";
  }
  return floodFillBestMove(state);
}`,
  },
  {
    title: "Python & JS Sandbox",
    badge: "100ms",
    badgeClass: "bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]",
    desc: "Zero-setup Monaco browser studio with isolated execution and tick replays.",
    file: "sandbox.config.json",
    code: `{
  "runtimes": ["python3", "node-vm"],
  "tickTimeoutMs": 100,
  "deterministic": true,
  "network": "disabled",
  "replayFormat": "frame-delta-v1"
}`,
  },
];

export function InteractiveShowcase() {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = TABS[activeIdx] ?? TABS[0]!;

  return (
    <div className="mt-10 overflow-hidden rounded-2xl border border-[#E5E5E0] bg-white shadow-[0_20px_40px_-16px_rgba(17,17,17,0.08)]">
      <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_0.95fr]">
        {/* Left: Code + Live 2D Canvas */}
        <div className="grid grid-cols-1 border-b border-[#E5E5E0] sm:grid-cols-2 lg:border-b-0 lg:border-r">
          <div className="flex flex-col bg-[#141416] text-[#E4E4E7]">
            <div className="flex items-center justify-between border-b border-white/10 bg-[#1C1C1F] px-4 py-2.5 font-mono text-xs">
              <span className="font-semibold text-white">{current.file}</span>
              <span className="text-[#10B981]">● Sandbox Ready</span>
            </div>
            <pre className="flex-1 overflow-x-auto p-4 font-mono text-[12.5px] leading-relaxed text-[#E4E4E7]">
              <code>{current.code}</code>
            </pre>
            <div className="border-t border-white/10 px-4 py-2 font-mono text-[11px] text-[#A1A1AA]">
              Identical 100ms per-tick cap for all players
            </div>
          </div>

          <GridPulseCanvas />
        </div>

        {/* Right: 4 Mode Selector Tabs */}
        <div className="flex flex-col divide-y divide-[#E5E5E0] bg-[#FAF9F6]">
          {TABS.map((tab, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={tab.title}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`flex-1 px-5 py-4 text-left transition-colors ${
                  isActive
                    ? "bg-white shadow-[inset_3px_0_0_#F97316]"
                    : "hover:bg-white/70"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-[15px] font-bold text-[#111111]">
                    {tab.title}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${tab.badgeClass}`}
                  >
                    {tab.badge}
                  </span>
                </div>
                <p className="mt-1 text-[13px] leading-snug text-[#52525B]">
                  {tab.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
