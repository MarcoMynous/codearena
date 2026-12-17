"use client";

import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Play,
  Rocket,
  Save,
  ShieldCheck,
  Shuffle,
} from "lucide-react";
import type { GridPulseMatchResult } from "@codearena/game-core";
import { GridPulseReplayCanvas } from "./GridPulseReplayCanvas";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-[#141416] font-mono text-xs text-[#A1A1AA]">
      Loading Monaco Editor...
    </div>
  ),
});

interface BotStudioIdeProps {
  bot: {
    id: string;
    name: string;
    language: string;
    draftCode: string;
    deployedVersionNumber: number | null;
    isValidated: boolean;
  };
}

export function BotStudioIde({ bot }: BotStudioIdeProps) {
  const [code, setCode] = useState(bot.draftCode);
  const [language, setLanguage] = useState(bot.language);
  const [opponent, setOpponent] = useState<"wanderer" | "greedy" | "tactical">("tactical");
  const [seed, setSeed] = useState(482910);
  const [saveState, setSaveState] = useState<"saved" | "dirty" | "saving">("saved");
  const [validated, setValidated] = useState(bot.isValidated);
  const [deployedVersion, setDeployedVersion] = useState(bot.deployedVersionNumber);
  const [simulating, setSimulating] = useState(false);
  const [validating, setValidating] = useState(false);
  const [deploying, setDeploying] = useState(false);
  const [banner, setBanner] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [simResult, setSimResult] = useState<
    (GridPulseMatchResult & { opponentName: string }) | null
  >(null);
  const [tickIdx, setTickIdx] = useState(0);

  const handleSave = async () => {
    setSaveState("saving");
    setBanner(null);
    try {
      const res = await fetch(`/api/studio/bots/${bot.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draftCode: code, language }),
      });
      if (res.ok) {
        setSaveState("saved");
        setValidated(false);
      } else {
        setBanner({ type: "err", text: "Failed to save draft." });
      }
    } catch {
      setBanner({ type: "err", text: "Network error while saving draft." });
    }
  };

  const handleRunSimulation = async () => {
    setSimulating(true);
    setBanner(null);
    try {
      const res = await fetch("/api/studio/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language, code, opponent, seed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBanner({ type: "err", text: data.error || "Simulation failed." });
      } else {
        setSimResult(data);
        setTickIdx(0);
      }
    } catch {
      setBanner({ type: "err", text: "Network error running simulation." });
    } finally {
      setSimulating(false);
    }
  };

  const handleValidate = async () => {
    setValidating(true);
    setBanner(null);
    try {
      const res = await fetch(`/api/studio/bots/${bot.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "validate", draftCode: code, language }),
      });
      const data = await res.json();
      if (res.ok && data.passed) {
        setValidated(true);
        setSaveState("saved");
        setBanner({
          type: "ok",
          text: `Validation passed! Avg latency: ${data.avgLatencyMs}ms · Max: ${data.maxLatencyMs}ms / 100ms cap.`,
        });
      } else {
        setValidated(false);
        setBanner({
          type: "err",
          text: data.error || "Validation failed — check your decide(state) return value.",
        });
      }
    } finally {
      setValidating(false);
    }
  };

  const handleDeploy = async () => {
    setDeploying(true);
    setBanner(null);
    try {
      const res = await fetch(`/api/studio/bots/${bot.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "deploy" }),
      });
      const data = await res.json();
      if (res.ok) {
        setDeployedVersion(data.deployedVersionNumber);
        setBanner({
          type: "ok",
          text: `Deployed ${bot.name} v${data.deployedVersionNumber} for ranked Arena battles!`,
        });
      } else {
        setBanner({ type: "err", text: data.error || "Deploy failed." });
      }
    } finally {
      setDeploying(false);
    }
  };

  const activeFrame = simResult?.frames[tickIdx];
  const activeEventA = activeFrame?.events.find((e) => e.bot === "A");

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F6F3]">
      {/* Focused Workspace Toolbar */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E0] bg-white px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/studio"
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[12.5px] font-semibold text-[#52525B] hover:bg-[#F7F6F3] hover:text-[#111111]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Studio
          </Link>
          <strong className="font-display text-[16px] text-[#111111]">
            {bot.name}
          </strong>
          <span className="rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#2563EB]">
            GridPulse
          </span>
          <span className="rounded-full border border-[#FED7AA] bg-[#FFF7ED] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#EA580C]">
            {deployedVersion ? `Deployed v${deployedVersion}` : "Draft Only"}
          </span>
          <span className="font-mono text-[11px] text-[#71717A]">
            {saveState === "saving"
              ? "Saving..."
              : saveState === "dirty"
                ? "● Unsaved changes"
                : "● Saved"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E5E5E0] bg-white px-3 text-[12px] font-semibold text-[#111111] hover:bg-[#FAF9F6]"
          >
            <Save className="h-3.5 w-3.5" />
            Save Draft
          </button>
          <button
            type="button"
            onClick={handleValidate}
            disabled={validating}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E5E5E0] bg-white px-3 text-[12px] font-semibold text-[#111111] hover:bg-[#FAF9F6] disabled:opacity-60"
          >
            {validating ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <ShieldCheck className="h-3.5 w-3.5 text-[#059669]" />
            )}
            Validate
          </button>
          <button
            type="button"
            onClick={handleDeploy}
            disabled={deploying || !validated}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#F97316] px-3.5 text-[12px] font-semibold text-white hover:bg-[#EA580C] disabled:opacity-50"
          >
            {deploying ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Rocket className="h-3.5 w-3.5" />
            )}
            Deploy Bot
          </button>
          <Link
            href="/arena"
            className="inline-flex h-8 items-center rounded-lg bg-[#111111] px-3 text-[12px] font-semibold text-white hover:bg-[#27272A]"
          >
            Enter Arena &rarr;
          </Link>
        </div>
      </header>

      {banner && (
        <div
          className={`flex items-center gap-2 border-b px-5 py-2 text-[12.5px] font-medium ${
            banner.type === "ok"
              ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]"
              : "border-[#FECDD3] bg-[#FFF1F2] text-[#BE123C]"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{banner.text}</span>
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="grid flex-1 grid-cols-1 lg:grid-cols-[1.05fr_0.95fr]">
        {/* Left: Monaco Editor + Simulation Config */}
        <div className="flex flex-col border-b border-[#E5E5E0] lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between border-b border-white/10 bg-[#1C1C1F] px-4 py-2 font-mono text-xs text-[#E4E4E7]">
            <div className="flex items-center gap-2.5">
              <strong className="text-white">
                {language === "python"
                  ? "bot.py"
                  : language === "typescript"
                    ? "bot.ts"
                    : "bot.js"}
              </strong>
              <select
                aria-label="Bot programming language"
                value={language}
                onChange={(e) => {
                  setLanguage(e.target.value);
                  setSaveState("dirty");
                }}
                className="rounded border border-white/15 bg-[#27272A] px-2 py-0.5 text-[11.5px] text-white outline-none"
              >
                <option value="javascript">JavaScript (VM Sandbox)</option>
                <option value="typescript">TypeScript (VM Sandbox)</option>
                <option value="python">Python 3 (Starter)</option>
              </select>
            </div>
            <span className="text-[#10B981]">● 100ms Hard Tick Limit</span>
          </div>

          <div className="min-h-[420px] flex-1 bg-[#141416]">
            <MonacoEditor
              height="100%"
              language={language === "python" ? "python" : language}
              theme="vs-dark"
              value={code}
              onChange={(val) => {
                setCode(val ?? "");
                setSaveState("dirty");
                setValidated(false);
              }}
              options={{
                minimap: { enabled: false },
                fontSize: 13,
                fontFamily: "JetBrains Mono, monospace",
                scrollBeyondLastLine: false,
                padding: { top: 14 },
              }}
            />
          </div>

          {/* Simulation Laboratory Controls */}
          <div className="border-t border-[#E5E5E0] bg-white p-4">
            <div className="flex items-center justify-between">
              <strong className="font-display text-[14.5px]">
                Simulation Laboratory
              </strong>
              {simResult && (
                <span className="font-mono text-[11.5px] font-semibold text-[#059669]">
                  Result: {simResult.winner === "A" ? "VICTORY" : simResult.winner === "B" ? "DEFEAT" : "DRAW"} ({simResult.scoreA}–{simResult.scoreB}) · Avg {simResult.avgLatencyMsA}ms
                </span>
              )}
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-[1.2fr_0.9fr_auto]">
              <div>
                <label className="mb-1 block font-mono text-[10.5px] font-bold uppercase text-[#71717A]">
                  Practice Opponent
                </label>
                <select
                  value={opponent}
                  onChange={(e) =>
                    setOpponent(e.target.value as "wanderer" | "greedy" | "tactical")
                  }
                  className="h-9 w-full rounded-lg border border-[#E5E5E0] bg-[#FAF9F6] px-2.5 text-[12.5px] font-medium"
                >
                  <option value="wanderer">Tier 1 · Wanderer</option>
                  <option value="greedy">Tier 2 · Greedy Collector</option>
                  <option value="tactical">Tier 3 · Tactical Hunter</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[10.5px] font-bold uppercase text-[#71717A]">
                  Deterministic Seed
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="number"
                    value={seed}
                    onChange={(e) => setSeed(Number(e.target.value) || 1)}
                    className="h-9 w-full rounded-lg border border-[#E5E5E0] bg-[#FAF9F6] px-2.5 font-mono text-[12.5px]"
                  />
                  <button
                    type="button"
                    onClick={() => setSeed(Math.floor(100000 + Math.random() * 899999))}
                    aria-label="Randomize seed"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E5E5E0] bg-white text-[#52525B] hover:text-[#111111]"
                  >
                    <Shuffle className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={handleRunSimulation}
                  disabled={simulating}
                  className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#F97316] px-4 text-[13px] font-semibold text-white hover:bg-[#EA580C] disabled:opacity-60"
                >
                  {simulating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Running...
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      Run Simulation
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right: 15x15 Canvas + Tick Inspector */}
        <div className="flex flex-col bg-white">
          <div className="border-b border-[#E5E5E0] p-4">
            <GridPulseReplayCanvas
              botAName={bot.name}
              botBName={simResult?.opponentName ?? "Sparring AI"}
              walls={simResult?.walls ?? []}
              frames={simResult?.frames ?? []}
              activeTickIndex={tickIdx}
              onTickChange={setTickIdx}
            />
          </div>

          {/* Tick Inspector */}
          <div className="flex-1 p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <strong className="font-display text-[14.5px]">
                Tick Inspector {activeFrame ? `(T${String(activeFrame.tick).padStart(3, "0")})` : ""}
              </strong>
              <span className="font-mono text-[11px] text-[#71717A]">
                Seed #{simResult?.seed ?? seed}
              </span>
            </div>

            {activeFrame && activeEventA ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <pre className="rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] p-3 font-mono text-[11.5px] leading-relaxed text-[#111111]">
                  {JSON.stringify(
                    {
                      tick: activeFrame.tick,
                      position: [activeFrame.botA.x, activeFrame.botA.y],
                      energy: activeFrame.botA.energy,
                      territory: activeFrame.scoreA,
                      action: activeEventA.action,
                      valid: activeEventA.valid,
                      latencyMs: activeEventA.latencyMs,
                    },
                    null,
                    2,
                  )}
                </pre>
                <div className="rounded-xl bg-[#141416] p-3 font-mono text-[11.5px] leading-relaxed text-[#D4D4D8]">
                  <div className="mb-1 text-[10.5px] text-[#A1A1AA]">
                    TICK EVENTS
                  </div>
                  {activeFrame.events.map((ev, i) => (
                    <div key={i} className="mb-1">
                      <span className={ev.bot === "A" ? "text-[#FB923C]" : "text-[#60A5FA]"}>
                        [Bot {ev.bot}]
                      </span>{" "}
                      {ev.action} ({ev.latencyMs}ms)
                      {ev.note ? ` · ${ev.note}` : ""}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] p-4 font-mono text-[12px] text-[#71717A]">
                Run a simulation to inspect per-tick state, actions, and latency.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
