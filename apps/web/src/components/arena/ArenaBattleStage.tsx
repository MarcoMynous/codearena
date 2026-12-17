"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bot,
  Loader2,
  Play,
  RotateCcw,
  Shield,
  Swords,
  Trophy,
} from "lucide-react";
import type { GridPulseFrame } from "@codearena/game-core";
import { GridPulseReplayCanvas } from "@/components/studio/GridPulseReplayCanvas";

export interface ArenaBotOption {
  id: string;
  name: string;
  language: string;
  deployedVersionNumber: number | null;
  isValidated: boolean;
}

export interface ArenaMatchRecord {
  id: string;
  mode: string;
  botName: string;
  opponentLabel: string;
  winner: string;
  scoreA: number;
  scoreB: number;
  eloBefore: number;
  eloAfter: number;
  eloDelta: number;
  seed: number;
  createdAt: string;
}

interface BattleApiResponse {
  matchId: string;
  mode: "ranked" | "casual";
  seed: number;
  winner: "A" | "B" | "DRAW";
  scoreA: number;
  scoreB: number;
  eloBefore: number;
  eloAfter: number;
  eloDelta: number;
  matchesPlayed: number;
  newTier: string;
  botName: string;
  opponentName: string;
  opponentRating: number;
  walls: Array<[number, number]>;
  frames: GridPulseFrame[];
}

interface ArenaBattleStageProps {
  bots: ArenaBotOption[];
  initialMatches: ArenaMatchRecord[];
  initialRating: {
    rating: number;
    matchesPlayed: number;
    tier: string;
  };
}

const OPPONENTS = [
  { id: "wanderer", label: "Wanderer · Tier 1", elo: 1050 },
  { id: "greedy", label: "Greedy Collector · Tier 2", elo: 1220 },
  { id: "tactical", label: "Tactical Hunter · Tier 3", elo: 1380 },
] as const;

export function ArenaBattleStage({
  bots,
  initialMatches,
  initialRating,
}: ArenaBattleStageProps) {
  const [selectedBotId, setSelectedBotId] = useState<string>(bots[0]?.id ?? "");
  const [mode, setMode] = useState<"ranked" | "casual">("ranked");
  const [opponentTier, setOpponentTier] = useState<
    "wanderer" | "greedy" | "tactical"
  >("greedy");
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [battle, setBattle] = useState<BattleApiResponse | null>(null);
  const [activeTick, setActiveTick] = useState(0);
  const [recentMatches, setRecentMatches] =
    useState<ArenaMatchRecord[]>(initialMatches);
  const [liveRating, setLiveRating] = useState(initialRating);

  async function launchBattle() {
    if (!selectedBotId) return;
    setRunning(true);
    setError(null);
    try {
      const res = await fetch("/api/arena/play", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          botId: selectedBotId,
          mode,
          opponentTier,
        }),
      });
      const data = (await res.json()) as BattleApiResponse & { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Failed to launch battle.");
        return;
      }

      setBattle(data);
      setActiveTick(0);
      setLiveRating({
        rating: data.eloAfter,
        matchesPlayed: data.matchesPlayed,
        tier: data.newTier,
      });

      const newRecord: ArenaMatchRecord = {
        id: data.matchId,
        mode: data.mode,
        botName: data.botName,
        opponentLabel: `${data.opponentName} (${data.opponentRating})`,
        winner: data.winner,
        scoreA: data.scoreA,
        scoreB: data.scoreB,
        eloBefore: data.eloBefore,
        eloAfter: data.eloAfter,
        eloDelta: data.eloDelta,
        seed: data.seed,
        createdAt: new Date().toISOString(),
      };
      setRecentMatches((prev) => [newRecord, ...prev].slice(0, 12));
    } catch {
      setError("Network error while executing match.");
    } finally {
      setRunning(false);
    }
  }

  return (
    <section
      id="battle-stage"
      className="mt-6 rounded-2xl border border-[#E5E5E0] bg-white p-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EFECE6] pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase text-[#2563EB]">
            <Bot className="h-3.5 w-3.5" />
            Live Bot Battle Stage · GridPulse
          </span>
          <h2 className="mt-2 font-display text-[22px] font-bold text-[#111111]">
            Launch an Official Match
          </h2>
          <p className="mt-0.5 text-[13.5px] text-[#52525B]">
            Run your autonomous bot inside the deterministic 15×15 sandbox.
            Ranked matches update your live Neon ELO and placement progress.
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] px-4 py-2.5 text-right font-mono text-[12px]">
          <div className="text-[10.5px] uppercase text-[#71717A]">
            GridPulse Live Rating
          </div>
          <div className="mt-0.5 font-display text-[20px] font-bold text-[#111111]">
            {liveRating.tier === "Unranked" ? "Unranked" : liveRating.rating}{" "}
            <span className="text-[13px] font-semibold text-[#2563EB]">
              ({liveRating.tier})
            </span>
          </div>
          <div className="text-[11px] text-[#71717A]">
            Placements: {Math.min(5, liveRating.matchesPlayed)} / 5
          </div>
        </div>
      </div>

      {/* Launcher Controls */}
      {bots.length === 0 ? (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-dashed border-[#E5E5E0] bg-[#FAF9F6] p-5">
          <div>
            <strong className="font-display text-[16px] text-[#111111]">
              Create a bot in Studio first
            </strong>
            <p className="mt-0.5 text-[13px] text-[#52525B]">
              You need at least one GridPulse bot project before entering the
              Arena battle stage.
            </p>
          </div>
          <Link
            href="/studio"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#F97316] px-4 text-[13px] font-semibold text-white hover:bg-[#EA580C]"
          >
            Open Bot Studio
          </Link>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-12">
          {/* Bot Selector */}
          <div className="md:col-span-4">
            <label className="block font-mono text-[10.5px] font-semibold uppercase text-[#71717A]">
              Your Autonomous Bot
            </label>
            <select
              value={selectedBotId}
              onChange={(e) => setSelectedBotId(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] px-3 text-[13px] font-semibold text-[#111111] outline-none focus:border-[#F97316]"
            >
              {bots.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.language}
                  {b.deployedVersionNumber ? ` · v${b.deployedVersionNumber}` : " · draft"})
                </option>
              ))}
            </select>
          </div>

          {/* Mode Selector */}
          <div className="md:col-span-3">
            <label className="block font-mono text-[10.5px] font-semibold uppercase text-[#71717A]">
              Match Mode
            </label>
            <div className="mt-1.5 grid grid-cols-2 rounded-xl border border-[#E5E5E0] bg-[#EFECE6] p-1">
              <button
                type="button"
                onClick={() => setMode("ranked")}
                className={`inline-flex h-8 items-center justify-center gap-1 rounded-lg text-[12px] font-semibold transition-colors ${
                  mode === "ranked"
                    ? "bg-white text-[#111111] shadow-xs"
                    : "text-[#52525B]"
                }`}
              >
                <Swords className="h-3.5 w-3.5 text-[#F97316]" />
                Ranked
              </button>
              <button
                type="button"
                onClick={() => setMode("casual")}
                className={`inline-flex h-8 items-center justify-center gap-1 rounded-lg text-[12px] font-semibold transition-colors ${
                  mode === "casual"
                    ? "bg-white text-[#111111] shadow-xs"
                    : "text-[#52525B]"
                }`}
              >
                <Shield className="h-3.5 w-3.5 text-[#059669]" />
                Casual
              </button>
            </div>
          </div>

          {/* Opponent Selector */}
          <div className="md:col-span-3">
            <label className="block font-mono text-[10.5px] font-semibold uppercase text-[#71717A]">
              Opponent
            </label>
            <select
              value={opponentTier}
              onChange={(e) =>
                setOpponentTier(
                  e.target.value as "wanderer" | "greedy" | "tactical",
                )
              }
              className="mt-1.5 h-10 w-full rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] px-3 text-[13px] font-semibold text-[#111111] outline-none focus:border-[#F97316]"
            >
              {OPPONENTS.map((opp) => (
                <option key={opp.id} value={opp.id}>
                  {opp.label} ({opp.elo})
                </option>
              ))}
            </select>
          </div>

          {/* Launch Button */}
          <div className="flex items-end md:col-span-2">
            <button
              type="button"
              disabled={running}
              onClick={launchBattle}
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-[#F97316] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#EA580C] disabled:opacity-60"
            >
              {running ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Running…
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" />
                  Launch
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="mt-4 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] px-4 py-2.5 font-mono text-[12px] text-[#E11D48]">
          {error}
        </div>
      )}

      {/* Active Battle Replay & Verdict */}
      {battle && (
        <div className="mt-6 grid grid-cols-1 gap-5 rounded-2xl border border-[#E5E5E0] bg-[#FAF9F6] p-5 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <GridPulseReplayCanvas
              botAName={battle.botName}
              botBName={battle.opponentName}
              walls={battle.walls}
              frames={battle.frames}
              activeTickIndex={activeTick}
              onTickChange={setActiveTick}
            />
          </div>

          <div className="flex flex-col justify-between gap-4 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold uppercase text-[#71717A]">
                  Official Verdict · Seed #{battle.seed}
                </span>
                <span className="rounded-full border border-[#E5E5E0] bg-white px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase text-[#52525B]">
                  {battle.mode}
                </span>
              </div>

              <div
                className={`mt-3 rounded-xl border p-4 ${
                  battle.winner === "A"
                    ? "border-[#A7F3D0] bg-[#ECFDF5]"
                    : battle.winner === "B"
                      ? "border-[#FECDD3] bg-[#FFF1F2]"
                      : "border-[#E5E5E0] bg-white"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`font-display text-[26px] font-bold ${
                      battle.winner === "A"
                        ? "text-[#059669]"
                        : battle.winner === "B"
                          ? "text-[#E11D48]"
                          : "text-[#3F3F46]"
                    }`}
                  >
                    {battle.winner === "A"
                      ? "VICTORY"
                      : battle.winner === "B"
                        ? "DEFEAT"
                        : "DRAW"}
                  </span>
                  {battle.mode === "ranked" && (
                    <span
                      className={`rounded-lg px-2.5 py-1 font-mono text-[13px] font-bold ${
                        battle.eloDelta >= 0
                          ? "bg-[#10B981]/15 text-[#059669]"
                          : "bg-[#E11D48]/15 text-[#E11D48]"
                      }`}
                    >
                      {battle.eloDelta >= 0
                        ? `+${battle.eloDelta}`
                        : battle.eloDelta}{" "}
                      ELO
                    </span>
                  )}
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3 font-mono text-[12px]">
                  <div className="rounded-lg bg-white/80 p-2.5">
                    <div className="text-[10px] uppercase text-[#71717A]">
                      {battle.botName} (You)
                    </div>
                    <div className="mt-0.5 font-display text-[22px] font-bold text-[#F97316]">
                      {battle.scoreA} tiles
                    </div>
                  </div>
                  <div className="rounded-lg bg-white/80 p-2.5">
                    <div className="text-[10px] uppercase text-[#71717A]">
                      {battle.opponentName}
                    </div>
                    <div className="mt-0.5 font-display text-[22px] font-bold text-[#2563EB]">
                      {battle.scoreB} tiles
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-3 rounded-xl border border-[#E5E5E0] bg-white p-3.5 font-mono text-[12px] text-[#3F3F46]">
                <div className="flex items-center justify-between">
                  <span>Rating Update</span>
                  <strong className="text-[#111111]">
                    {battle.eloBefore} → {battle.eloAfter}
                  </strong>
                </div>
                <div className="mt-1.5 flex items-center justify-between">
                  <span>Placement Progress</span>
                  <strong className="text-[#111111]">
                    {Math.min(5, battle.matchesPlayed)} / 5 ({battle.newTier})
                  </strong>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={running}
                onClick={launchBattle}
                className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#111111] px-4 text-[13px] font-semibold text-white hover:bg-[#27272A]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Rematch (New Seed)
              </button>
              <Link
                href={`/studio/gridpulse/${selectedBotId}`}
                className="inline-flex h-10 items-center justify-center rounded-xl border border-[#E5E5E0] bg-white px-4 text-[13px] font-semibold text-[#111111] hover:bg-[#FAF9F6]"
              >
                Tune in Studio
              </Link>
              <Link
                href="/leaderboard"
                className="inline-flex h-10 items-center justify-center gap-1 rounded-xl border border-[#FED7AA] bg-[#FFF7ED] px-3.5 text-[13px] font-semibold text-[#EA580C] hover:bg-[#FFEDD5]"
              >
                <Trophy className="h-3.5 w-3.5" />
                Ladder
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Recent Arena Matches */}
      {recentMatches.length > 0 && (
        <div className="mt-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-[16px] font-bold text-[#111111]">
              Your Recent Arena Matches
            </h3>
            <span className="font-mono text-[11px] text-[#71717A]">
              Persisted in Neon PostgreSQL
            </span>
          </div>
          <div className="mt-2.5 overflow-x-auto rounded-xl border border-[#E5E5E0]">
            <table className="w-full text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-[#E5E5E0] bg-[#FAF9F6] font-mono text-[10px] uppercase text-[#71717A]">
                  <th className="px-3.5 py-2.5">Result</th>
                  <th className="px-3.5 py-2.5">Bot</th>
                  <th className="px-3.5 py-2.5">Opponent</th>
                  <th className="px-3.5 py-2.5">Score</th>
                  <th className="px-3.5 py-2.5">Mode</th>
                  <th className="px-3.5 py-2.5">ELO</th>
                  <th className="px-3.5 py-2.5 text-right">Replay</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6]">
                {recentMatches.map((m) => (
                  <tr key={m.id}>
                    <td className="px-3.5 py-2.5 font-mono font-bold">
                      <span
                        className={
                          m.winner === "A"
                            ? "text-[#059669]"
                            : m.winner === "B"
                              ? "text-[#E11D48]"
                              : "text-[#71717A]"
                        }
                      >
                        {m.winner === "A"
                          ? "WIN"
                          : m.winner === "B"
                            ? "LOSS"
                            : "DRAW"}
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5 font-semibold text-[#111111]">
                      {m.botName}
                    </td>
                    <td className="px-3.5 py-2.5 text-[#52525B]">
                      {m.opponentLabel}
                    </td>
                    <td className="px-3.5 py-2.5 font-mono">
                      <span className="text-[#F97316]">{m.scoreA}</span> –{" "}
                      <span className="text-[#2563EB]">{m.scoreB}</span>
                    </td>
                    <td className="px-3.5 py-2.5 font-mono text-[11px] uppercase text-[#71717A]">
                      {m.mode}
                    </td>
                    <td className="px-3.5 py-2.5 font-mono font-semibold">
                      {m.mode === "ranked" ? (
                        <span
                          className={
                            m.eloDelta >= 0
                              ? "text-[#059669]"
                              : "text-[#E11D48]"
                          }
                        >
                          {m.eloAfter} ({m.eloDelta >= 0 ? `+${m.eloDelta}` : m.eloDelta})
                        </span>
                      ) : (
                        <span className="text-[#71717A]">Unranked</span>
                      )}
                    </td>
                    <td className="px-3.5 py-2.5 text-right">
                      <Link
                        href={`/replays/${m.id}`}
                        className="font-mono text-[11.5px] font-semibold text-[#2563EB] hover:underline"
                      >
                        Watch &rarr;
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
