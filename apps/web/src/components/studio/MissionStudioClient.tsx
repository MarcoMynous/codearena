"use client";

import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Lightbulb,
  Loader2,
  Play,
  XCircle,
} from "lucide-react";
import type { FlagHeistFrame, GridPulseFrame } from "@codearena/game-core";
import type { CourseMission, CourseTrack } from "@/lib/courses";
import { GridPulseReplayCanvas } from "@/components/studio/GridPulseReplayCanvas";
import { FlagHeistCanvas } from "@/components/arena/FlagHeistCanvas";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[340px] items-center justify-center bg-[#141416] font-mono text-[12px] text-[#A1A1AA]">
      Loading Monaco Editor…
    </div>
  ),
});

interface MissionValidationResponse {
  passed: boolean;
  xpAwarded: number;
  objectives: Array<{ label: string; passed: boolean; detail: string }>;
  certificateId: string | null;
  replay:
    | {
        game: "gridpulse";
        opponentName: string;
        scoreA: number;
        scoreB: number;
        winner: string;
        walls: Array<[number, number]>;
        frames: GridPulseFrame[];
      }
    | {
        game: "flagheist";
        opponentName: string;
        scoreA: number;
        scoreB: number;
        winner: string;
        walls: Array<[number, number]>;
        frames: FlagHeistFrame[];
      };
  error?: string;
}

export function MissionStudioClient({
  track,
  mission,
  initialCode,
  alreadyCompleted,
  nextMissionHref,
}: {
  track: CourseTrack;
  mission: CourseMission;
  initialCode: string;
  alreadyCompleted: boolean;
  nextMissionHref: string | null;
}) {
  const [code, setCode] = useState(initialCode);
  const [hintLevel, setHintLevel] = useState(0);
  const [validating, setValidating] = useState(false);
  const [result, setResult] = useState<MissionValidationResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTick, setActiveTick] = useState(0);

  async function validateMission() {
    setValidating(true);
    setError(null);
    try {
      const res = await fetch("/api/courses/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          trackSlug: track.slug,
          missionSlug: mission.slug,
          code,
        }),
      });
      const data = (await res.json()) as MissionValidationResponse;
      if (!res.ok) {
        setError(data.error ?? "Validation failed.");
        return;
      }
      setResult(data);
      setActiveTick(0);
    } finally {
      setValidating(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F6F3] text-[#111111]">
      {/* Focused Mission Header */}
      <header className="flex h-14 items-center justify-between border-b border-[#E5E5E0] bg-white px-4">
        <div className="flex items-center gap-3">
          <Link
            href="/courses"
            className="inline-flex items-center gap-1 rounded-lg border border-[#E5E5E0] px-2.5 py-1 font-mono text-[12px] font-semibold text-[#52525B] hover:bg-[#FAF9F6] hover:text-[#111111]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Courses
          </Link>
          <span className="font-display text-[16px] font-bold">
            {mission.title}
          </span>
          <span className="hidden rounded-full border border-[#FED7AA] bg-[#FFF7ED] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#EA580C] sm:inline">
            {mission.game} · Seed #{mission.seed} · +{mission.xp} XP
          </span>
          {alreadyCompleted && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2 py-0.5 font-mono text-[10px] font-bold text-[#059669]">
              <CheckCircle2 className="h-3 w-3" />
              Completed
            </span>
          )}
        </div>

        <button
          type="button"
          disabled={validating}
          onClick={validateMission}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#F97316] px-4 text-[13px] font-semibold text-white hover:bg-[#EA580C] disabled:opacity-60"
        >
          {validating ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Validating…
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 fill-current" />
              Validate Mission
            </>
          )}
        </button>
      </header>

      <div className="grid flex-1 grid-cols-1 lg:grid-cols-12">
        {/* Left: Briefing + Objectives + Progressive Hints + Replay */}
        <aside className="space-y-5 border-r border-[#E5E5E0] bg-white p-5 lg:col-span-5">
          <div>
            <div className="font-mono text-[10.5px] font-bold uppercase text-[#71717A]">
              {track.title}
            </div>
            <p className="mt-2 text-[14px] leading-relaxed text-[#27272A]">
              {mission.briefing}
            </p>
            <div className="mt-3 rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] p-3 font-mono text-[12px] text-[#3F3F46]">
              <strong>Key Concept:</strong> {mission.concept}
            </div>
          </div>

          {/* Deterministic Objectives */}
          <div>
            <div className="font-mono text-[11px] font-bold uppercase text-[#71717A]">
              Mission Objectives (Seed #{mission.seed})
            </div>
            <div className="mt-2 space-y-2">
              {result ? (
                result.objectives.map((obj, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start gap-2 rounded-xl border p-3 text-[12.5px] ${
                      obj.passed
                        ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]"
                        : "border-[#FECDD3] bg-[#FFF1F2] text-[#9F1239]"
                    }`}
                  >
                    {obj.passed ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D48]" />
                    )}
                    <div>
                      <strong className="block">{obj.label}</strong>
                      <span className="font-mono text-[11px] opacity-90">
                        {obj.detail}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-xl border border-dashed border-[#E5E5E0] bg-[#FAF9F6] p-3.5 text-[12.5px] text-[#52525B]">
                  Click <strong>Validate Mission</strong> to run your bot on
                  deterministic Seed #{mission.seed} and grade objectives.
                </div>
              )}
            </div>
          </div>

          {/* Success / Certificate Celebration */}
          {result?.passed && (
            <div className="rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] p-4">
              <div className="font-display text-[17px] font-bold text-[#065F46]">
                Mission Passed! +{result.xpAwarded} Course XP
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {result.certificateId && (
                  <Link
                    href={`/certificates/${result.certificateId}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#059669] px-3.5 text-[12.5px] font-semibold text-white hover:bg-[#047857]"
                  >
                    <Award className="h-4 w-4" />
                    Claim Track Certificate
                  </Link>
                )}
                {nextMissionHref && (
                  <Link
                    href={nextMissionHref}
                    className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#111111] px-3.5 text-[12.5px] font-semibold text-white hover:bg-[#27272A]"
                  >
                    Next Mission <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </div>
          )}

          {/* 3-Level Progressive Hints */}
          <div className="rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF]/60 p-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-[#2563EB]">
                <Lightbulb className="h-4 w-4" />
                Guided Hints ({hintLevel}/3)
              </span>
              {hintLevel < 3 && (
                <button
                  type="button"
                  onClick={() => setHintLevel((h) => Math.min(3, h + 1))}
                  className="rounded-lg bg-[#2563EB] px-2.5 py-1 font-mono text-[11px] font-semibold text-white hover:bg-[#1D4ED8]"
                >
                  Reveal Hint {hintLevel + 1}
                </button>
              )}
            </div>
            {hintLevel > 0 && (
              <div className="mt-2.5 space-y-2">
                {mission.hints.slice(0, hintLevel).map((h, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-[#BFDBFE] bg-white p-2.5 text-[12.5px] text-[#1E3A8A]"
                  >
                    {h}
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Right: Monaco Editor + Live Mission Replay */}
        <div className="flex flex-col lg:col-span-7">
          <div className="h-[360px] bg-[#141416]">
            <MonacoEditor
              height="100%"
              defaultLanguage="javascript"
              theme="vs-dark"
              value={code}
              onChange={(val) => setCode(val ?? "")}
              options={{
                fontSize: 13.5,
                minimap: { enabled: false },
                padding: { top: 12 },
              }}
            />
          </div>

          <div className="flex-1 border-t border-[#E5E5E0] bg-[#FAF9F6] p-5">
            {error && (
              <div className="mb-4 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] p-3 font-mono text-[12px] text-[#E11D48]">
                {error}
              </div>
            )}

            {result?.replay ? (
              result.replay.game === "gridpulse" ? (
                <GridPulseReplayCanvas
                  botAName="Your Mission Bot"
                  botBName={result.replay.opponentName}
                  walls={result.replay.walls}
                  frames={result.replay.frames}
                  activeTickIndex={activeTick}
                  onTickChange={setActiveTick}
                />
              ) : (
                <FlagHeistCanvas
                  botAName="Your Mission Bot"
                  botBName={result.replay.opponentName}
                  walls={result.replay.walls}
                  frames={result.replay.frames}
                />
              )
            ) : (
              <div className="rounded-xl border border-dashed border-[#E5E5E0] bg-white p-8 text-center text-[13.5px] text-[#71717A]">
                Run <strong>Validate Mission</strong> to watch your bot execute
                live on deterministic Seed #{mission.seed}.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
