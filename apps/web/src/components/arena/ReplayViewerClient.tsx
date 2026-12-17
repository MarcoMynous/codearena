"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bug,
  Check,
  Copy,
  Share2,
  Trophy,
} from "lucide-react";
import type { GridPulseFrame } from "@codearena/game-core";
import { GridPulseReplayCanvas } from "@/components/studio/GridPulseReplayCanvas";

interface ReplayViewerClientProps {
  match: {
    id: string;
    mode: string;
    poolId: string;
    seed: number;
    botId: string | null;
    botName: string;
    opponentLabel: string;
    winner: string;
    scoreA: number;
    scoreB: number;
    eloBefore: number;
    eloAfter: number;
    eloDelta: number;
    ownerHandle: string;
    createdAt: string;
  };
  walls: Array<[number, number]>;
  frames: GridPulseFrame[];
  initialTick?: number;
}

export function ReplayViewerClient({
  match,
  walls,
  frames,
  initialTick = 0,
}: ReplayViewerClientProps) {
  const [activeTick, setActiveTick] = useState(
    Math.min(Math.max(0, initialTick), Math.max(0, frames.length - 1)),
  );
  const [copied, setCopied] = useState(false);

  // Compute action distribution (MOVE / DASH / PULSE / WAIT) across all frames
  const actionStats = useMemo(() => {
    const countsA = { MOVE: 0, DASH: 0, PULSE: 0, WAIT: 0 };
    const countsB = { MOVE: 0, DASH: 0, PULSE: 0, WAIT: 0 };
    const bucket = (act: string): keyof typeof countsA => {
      if (act.startsWith("DASH")) return "DASH";
      if (act === "PULSE") return "PULSE";
      if (act.startsWith("MOVE")) return "MOVE";
      return "WAIT";
    };
    for (const f of frames) {
      const evA = f.events.find((e) => e.bot === "A");
      const evB = f.events.find((e) => e.bot === "B");
      if (evA) countsA[bucket(evA.action)]++;
      if (evB) countsB[bucket(evB.action)]++;
    }
    return { countsA, countsB };
  }, [frames]);

  const currentFrame = frames[activeTick] ?? frames[0];

  function copyShareUrl() {
    if (typeof window === "undefined") return;
    const url = `${window.location.origin}/replays/${match.id}?tick=${activeTick + 1}`;
    void navigator.clipboard.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="bg-drafting-grid min-h-screen pb-16 text-[#111111]">
      <header className="sticky top-0 z-30 border-b border-[#E5E5E0] bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between px-5">
          <Link
            href="/arena"
            className="inline-flex items-center gap-1.5 font-mono text-[12px] font-semibold text-[#52525B] hover:text-[#111111]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            CodeArena Arena
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={copyShareUrl}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E5E5E0] bg-white px-3 font-mono text-[11.5px] font-semibold hover:bg-[#FAF9F6]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#059669]" />
                  Link Copied
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5 text-[#F97316]" />
                  Share Tick #{activeTick + 1}
                </>
              )}
            </button>
            {match.botId && (
              <Link
                href={`/studio/gridpulse/${match.botId}?seed=${match.seed}&tick=${activeTick + 1}`}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#111111] px-3 font-mono text-[11.5px] font-semibold text-white hover:bg-[#27272A]"
              >
                <Bug className="h-3.5 w-3.5 text-[#F97316]" />
                Debug Tick {activeTick + 1} in Studio
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-5 pt-7">
        {/* Verdict & Metadata Banner */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5E5E0] bg-white p-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-bold uppercase text-[#71717A]">
              <span className="rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 text-[#2563EB]">
                Screen A15 · {match.mode} Replay
              </span>
              <span>Seed #{match.seed}</span>
              <span>·</span>
              <span>@{match.ownerHandle}</span>
            </div>
            <h1 className="mt-2 font-display text-[28px] font-bold">
              <span className="text-[#F97316]">{match.botName}</span>{" "}
              <span className="text-[#A1A1AA]">vs</span>{" "}
              <span className="text-[#2563EB]">{match.opponentLabel}</span>
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right font-mono">
              <div
                className={`font-display text-[26px] font-bold leading-none ${
                  match.winner === "A"
                    ? "text-[#059669]"
                    : match.winner === "B"
                      ? "text-[#E11D48]"
                      : "text-[#52525B]"
                }`}
              >
                {match.scoreA} – {match.scoreB}
              </div>
              <div className="mt-1 text-[11.5px] text-[#71717A]">
                {match.mode === "casual"
                  ? "Casual Match"
                  : `${match.eloBefore} → ${match.eloAfter} (${
                      match.eloDelta >= 0 ? `+${match.eloDelta}` : match.eloDelta
                    } ELO)`}
              </div>
            </div>
          </div>
        </section>

        {/* Replay Canvas + Tick Telemetry & Action Distribution */}
        <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-[#E5E5E0] bg-white p-5 lg:col-span-7">
            {frames.length > 0 ? (
              <GridPulseReplayCanvas
                botAName={match.botName}
                botBName={match.opponentLabel}
                walls={walls}
                frames={frames}
                activeTickIndex={activeTick}
                onTickChange={setActiveTick}
              />
            ) : (
              <div className="rounded-xl border border-dashed border-[#E5E5E0] bg-[#FAF9F6] p-10 text-center text-[13.5px] text-[#71717A]">
                Replay frames were not recorded for this legacy match.
              </div>
            )}
          </div>

          <div className="space-y-5 lg:col-span-5">
            {/* Live Tick Inspector Snapshot */}
            {currentFrame && (
              <div className="rounded-2xl border border-[#E5E5E0] bg-white p-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-[17px] font-bold">
                    Tick Inspector · T{String(currentFrame.tick).padStart(3, "0")}
                  </h2>
                  <span className="font-mono text-[11px] text-[#71717A]">
                    {currentFrame.orbs.length} orbs active
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 font-mono text-[12px]">
                  <div className="rounded-xl border border-[#FED7AA] bg-[#FFF7ED] p-3">
                    <div className="text-[10.5px] font-bold uppercase text-[#EA580C]">
                      Bot A (Orange)
                    </div>
                    <div className="mt-1">
                      Pos: ({currentFrame.botA.x}, {currentFrame.botA.y})
                    </div>
                    <div>Energy: {currentFrame.botA.energy} / 6</div>
                    <div>Tiles: {currentFrame.scoreA}</div>
                    <div className="mt-1 font-bold text-[#111111]">
                      Action:{" "}
                      {currentFrame.events.find((e) => e.bot === "A")?.action ??
                        "WAIT"}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-3">
                    <div className="text-[10.5px] font-bold uppercase text-[#2563EB]">
                      Bot B (Cobalt)
                    </div>
                    <div className="mt-1">
                      Pos: ({currentFrame.botB.x}, {currentFrame.botB.y})
                    </div>
                    <div>Energy: {currentFrame.botB.energy} / 6</div>
                    <div>Tiles: {currentFrame.scoreB}</div>
                    <div className="mt-1 font-bold text-[#111111]">
                      Action:{" "}
                      {currentFrame.events.find((e) => e.bot === "B")?.action ??
                        "WAIT"}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Action Distribution (A15 Spec) */}
            <div className="rounded-2xl border border-[#E5E5E0] bg-white p-5">
              <h2 className="font-display text-[17px] font-bold">
                Action Distribution ({frames.length} ticks)
              </h2>
              <div className="mt-3 space-y-2.5 font-mono text-[12px]">
                {(["MOVE", "DASH", "PULSE", "WAIT"] as const).map((act) => (
                  <div key={act} className="flex items-center justify-between">
                    <span className="font-semibold text-[#52525B]">{act}</span>
                    <div className="flex items-center gap-4">
                      <span className="text-[#F97316]">
                        A: {actionStats.countsA[act]}
                      </span>
                      <span className="text-[#2563EB]">
                        B: {actionStats.countsB[act]}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Links */}
            <div className="flex flex-wrap gap-2.5">
              <Link
                href="/leaderboard/bots/gridpulse"
                className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#111111] px-4 text-[13px] font-semibold text-white hover:bg-[#27272A]"
              >
                <Trophy className="h-4 w-4 text-[#F97316]" />
                Automated Ladder
              </Link>
              <button
                type="button"
                onClick={copyShareUrl}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E5E5E0] bg-white px-4 text-[13px] font-semibold hover:bg-[#FAF9F6]"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy Replay URL
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
