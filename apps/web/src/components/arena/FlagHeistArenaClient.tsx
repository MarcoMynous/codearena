"use client";

import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowLeft, Flag, Loader2, Play, Shield, Swords } from "lucide-react";
import { FLAGHEIST_STARTER_JS, type FlagHeistFrame } from "@codearena/game-core";
import { AppShell } from "@/components/shell/AppShell";
import { FlagHeistCanvas } from "@/components/arena/FlagHeistCanvas";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[320px] items-center justify-center bg-[#141416] font-mono text-[12px] text-[#A1A1AA]">
      Loading Monaco Editor…
    </div>
  ),
});

interface FlagHeistArenaClientProps {
  user: {
    handle: string;
    planTier: string;
  };
  initialRating: {
    rating: number;
    matchesPlayed: number;
    tier: string;
  };
}

interface FlagHeistResponse {
  matchId: string;
  mode: "ranked" | "casual";
  seed: number;
  winner: "A" | "B" | "DRAW";
  capturesA: number;
  capturesB: number;
  eloBefore: number;
  eloAfter: number;
  eloDelta: number;
  matchesPlayed: number;
  tier: string;
  botName: string;
  opponentName: string;
  walls: Array<[number, number]>;
  frames: FlagHeistFrame[];
  error?: string;
}

export function FlagHeistArenaClient({
  user,
  initialRating,
}: FlagHeistArenaClientProps) {
  const [code, setCode] = useState(FLAGHEIST_STARTER_JS);
  const [mode, setMode] = useState<"ranked" | "casual">("ranked");
  const [opponent, setOpponent] = useState<"runner" | "interceptor">("runner");
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<FlagHeistResponse | null>(null);
  const [rating, setRating] = useState(initialRating);

  async function launchMatch() {
    setRunning(true);
    setError(null);
    try {
      const res = await fetch("/api/arena/flagheist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          botName: `@${user.handle} CTF Bot`,
          mode,
          opponent,
        }),
      });
      const data = (await res.json()) as FlagHeistResponse;
      if (!res.ok) {
        setError(data.error ?? "Failed to run FlagHeist match.");
        return;
      }
      setResult(data);
      setRating({
        rating: data.eloAfter,
        matchesPlayed: data.matchesPlayed,
        tier: data.tier,
      });
    } finally {
      setRunning(false);
    }
  }

  return (
    <AppShell sectionLabel="Arena / FlagHeist" user={user}>
      <div className="mb-4 flex items-center justify-between">
        <Link
          href="/arena"
          className="inline-flex items-center gap-1.5 font-mono text-[12px] font-semibold text-[#52525B] hover:text-[#111111]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Arena
        </Link>
        <Link
          href="/studio/docs/flagheist"
          className="font-mono text-[12px] font-semibold text-[#2563EB] hover:underline"
        >
          FlagHeist API Docs &rarr;
        </Link>
      </div>

      {/* Header */}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11.5px] font-bold uppercase tracking-widest text-[#F97316]">
            Official Game #2 / Capture the Flag
          </div>
          <h1 className="mt-1 font-display text-[34px] font-bold tracking-tight text-[#111111]">
            FlagHeist Arena.
          </h1>
          <p className="mt-1 text-[14.5px] text-[#3F3F46]">
            Infiltrate the enemy base, steal their flag, dodge <code>TAG</code>{" "}
            interceptors, and score 3 captures first. Independent{" "}
            <code>bot:flagheist:live</code> ELO.
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E5E0] bg-white px-4 py-2.5 text-right font-mono text-[12px]">
          <div className="text-[10px] uppercase text-[#71717A]">
            FlagHeist Live ELO
          </div>
          <div className="font-display text-[20px] font-bold">
            {rating.matchesPlayed > 0 ? rating.rating : "—"}{" "}
            <span className="text-[13px] text-[#F97316]">({rating.tier})</span>
          </div>
          <div className="text-[11px] text-[#71717A]">
            Placements: {Math.min(5, rating.matchesPlayed)} / 5
          </div>
        </div>
      </section>

      {/* Split IDE + Live Battle Stage */}
      <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Monaco Editor + Launch Controls */}
        <div className="flex flex-col rounded-2xl border border-[#E5E5E0] bg-white p-5 lg:col-span-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-[#111111]">
              <Flag className="h-3.5 w-3.5 text-[#F97316]" />
              flagheist_bot.js
            </span>
            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-lg bg-[#EFECE6] p-0.5">
                <button
                  type="button"
                  onClick={() => setMode("ranked")}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11.5px] font-semibold ${
                    mode === "ranked" ? "bg-white text-[#111111]" : "text-[#52525B]"
                  }`}
                >
                  <Swords className="h-3 w-3 text-[#F97316]" />
                  Ranked
                </button>
                <button
                  type="button"
                  onClick={() => setMode("casual")}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11.5px] font-semibold ${
                    mode === "casual" ? "bg-white text-[#111111]" : "text-[#52525B]"
                  }`}
                >
                  <Shield className="h-3 w-3 text-[#059669]" />
                  Casual
                </button>
              </div>
              <select
                value={opponent}
                onChange={(e) =>
                  setOpponent(e.target.value as "runner" | "interceptor")
                }
                className="h-8 rounded-lg border border-[#E5E5E0] bg-[#FAF9F6] px-2 text-[12px] font-semibold outline-none"
              >
                <option value="runner">Flag Runner (1120)</option>
                <option value="interceptor">Flag Interceptor (1340)</option>
              </select>
            </div>
          </div>

          <div className="h-[340px] overflow-hidden rounded-xl border border-[#E5E5E0] bg-[#141416]">
            <MonacoEditor
              height="100%"
              defaultLanguage="javascript"
              theme="vs-dark"
              value={code}
              onChange={(val) => setCode(val ?? "")}
              options={{
                fontSize: 13,
                minimap: { enabled: false },
                padding: { top: 12 },
              }}
            />
          </div>

          {error && (
            <div className="mt-3 rounded-lg border border-[#FECDD3] bg-[#FFF1F2] p-2.5 font-mono text-[12px] text-[#E11D48]">
              {error}
            </div>
          )}

          <button
            type="button"
            disabled={running}
            onClick={launchMatch}
            className="mt-4 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-[#F97316] text-[13.5px] font-semibold text-white hover:bg-[#EA580C] disabled:opacity-60"
          >
            {running ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Simulating FlagHeist Match…
              </>
            ) : (
              <>
                <Play className="h-4 w-4 fill-current" />
                Launch {mode === "ranked" ? "Ranked" : "Casual"} FlagHeist Match
              </>
            )}
          </button>
        </div>

        {/* Right: Live Replay Canvas & Verdict */}
        <div className="lg:col-span-6">
          {result ? (
            <div className="space-y-4">
              <div
                className={`flex items-center justify-between rounded-2xl border px-5 py-4 ${
                  result.winner === "A"
                    ? "border-[#A7F3D0] bg-[#ECFDF5]"
                    : result.winner === "B"
                      ? "border-[#FECDD3] bg-[#FFF1F2]"
                      : "border-[#E5E5E0] bg-white"
                }`}
              >
                <div>
                  <span className="font-mono text-[10.5px] uppercase text-[#52525B]">
                    Seed #{result.seed} · {result.mode}
                  </span>
                  <div
                    className={`font-display text-[24px] font-bold ${
                      result.winner === "A"
                        ? "text-[#059669]"
                        : result.winner === "B"
                          ? "text-[#E11D48]"
                          : "text-[#111111]"
                    }`}
                  >
                    {result.winner === "A"
                      ? "VICTORY"
                      : result.winner === "B"
                        ? "DEFEAT"
                        : "DRAW"}{" "}
                    ({result.capturesA} – {result.capturesB})
                  </div>
                </div>
                {result.mode === "ranked" && (
                  <div className="text-right font-mono text-[13px] font-bold">
                    {result.eloBefore} &rarr; {result.eloAfter} (
                    {result.eloDelta >= 0 ? `+${result.eloDelta}` : result.eloDelta})
                  </div>
                )}
              </div>

              <FlagHeistCanvas
                botAName={result.botName}
                botBName={result.opponentName}
                walls={result.walls}
                frames={result.frames}
              />
            </div>
          ) : (
            <div className="flex h-full min-h-[420px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#E5E5E0] bg-white p-8 text-center">
              <Flag className="h-10 w-10 text-[#F97316]" />
              <h2 className="mt-3 font-display text-[20px] font-bold">
                Ready for Capture the Flag
              </h2>
              <p className="mt-1 max-w-[360px] text-[13.5px] text-[#52525B]">
                Edit <code>decide(state)</code> on the left and click{" "}
                <strong>Launch Match</strong> to watch your bot steal the Cobalt
                flag in real time.
              </p>
            </div>
          )}
        </div>
      </section>
    </AppShell>
  );
}
