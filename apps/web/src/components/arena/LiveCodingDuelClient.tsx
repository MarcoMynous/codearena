"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Flag,
  Loader2,
  Play,
  Send,
  ShieldAlert,
  Users,
  Wifi,
  WifiOff,
  XCircle,
} from "lucide-react";

const MonacoEditor = dynamic(() => import("@monaco-editor/react"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-[#141416] font-mono text-[12px] text-[#A1A1AA]">
      Loading Monaco Editor…
    </div>
  ),
});

interface DuelStatePayload {
  serverNow: string;
  duel: {
    id: string;
    roomCode: string | null;
    mode: string;
    status: "WAITING" | "ACTIVE" | "COMPLETED" | "CANCELLED";
    language: string;
    durationSec: number;
    totalTests: number;
    isSoloChallenge: boolean;
    startedAt: string | null;
    expiresAt: string | null;
    winnerUserId: string | null;
    winReason: string | null;
    hostEloDelta: number;
    guestEloDelta: number;
  };
  problem: {
    slug: string;
    title: string;
    difficulty: string;
    topic: string;
    timeLimitMs: number;
    memoryLimitMb: number;
    statement: string;
    constraints: string[];
    examples: Array<{ input: string; output: string; explanation?: string }>;
    starterJs: string;
  };
  me: {
    role: "host" | "guest";
    userId: string;
    handle: string;
    rating: number;
    bestPassed: number;
    status: string;
    presence: "connected";
  };
  opponent: {
    joined: boolean;
    handle: string | null;
    rating: number;
    bestPassed: number;
    status: string;
    presence: "connected" | "reconnecting" | "disconnected";
    lastSeenAgoMs: number | null;
  };
  mySubmissions: Array<{
    id: string;
    verdict: string;
    passedCount: number;
    totalCount: number;
    runtimeMs: number;
    submittedAt: string;
  }>;
}

interface JudgeOutcome {
  name: string;
  group: string;
  isHidden: boolean;
  passed: boolean;
  runtimeMs: number;
  got?: string;
  expected?: string;
  error?: string;
}

interface JudgePayload {
  verdict: string;
  passedCount: number;
  totalCount: number;
  totalRuntimeMs: number;
  errorMessage?: string;
  outcomes: JudgeOutcome[];
  matchCompleted?: boolean;
  error?: string;
}

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function LiveCodingDuelClient({
  initialState,
}: {
  initialState: DuelStatePayload;
}) {
  const router = useRouter();
  const [state, setState] = useState<DuelStatePayload>(initialState);
  const [rttMs, setRttMs] = useState<number>(38);
  const [syncError, setSyncError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [leftTab, setLeftTab] = useState<"description" | "rules" | "submissions">(
    "description",
  );

  // Match-scoped draft persistence
  const draftKey = `codearena:duel:${initialState.duel.id}:draft`;
  const [code, setCode] = useState<string>(() => {
    if (typeof window !== "undefined") {
      const saved = window.localStorage.getItem(draftKey);
      if (saved) return saved;
    }
    return initialState.problem.starterJs;
  });

  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [runningSample, setRunningSample] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [starting, setStarting] = useState(false);
  const [judgeStage, setJudgeStage] = useState<string | null>(null);
  const [judgeResult, setJudgeResult] = useState<JudgePayload | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const pollTimerRef = useRef<number | null>(null);

  const handleCodeChange = (next: string) => {
    setCode(next);
    try {
      window.localStorage.setItem(draftKey, next);
    } catch {
      // ignore quota errors
    }
  };

  // Fast, low-latency heartbeat + state sync (every 2.5s)
  const syncDuel = useCallback(async () => {
    const start = performance.now();
    try {
      const res = await fetch(`/api/duels/${initialState.duel.id}`, {
        cache: "no-store",
      });
      if (!res.ok) {
        setSyncError(true);
        return;
      }
      const data = (await res.json()) as DuelStatePayload;
      setRttMs(Math.max(1, Math.round(performance.now() - start)));
      setSyncError(false);
      setState(data);
      if (data.duel.status === "COMPLETED") {
        router.push(`/arena/match/${data.duel.id}/results`);
      }
    } catch {
      setSyncError(true);
    }
  }, [initialState.duel.id, router]);

  useEffect(() => {
    if (state.duel.status === "COMPLETED") {
      router.push(`/arena/match/${state.duel.id}/results`);
      return;
    }
    pollTimerRef.current = window.setInterval(() => {
      void syncDuel();
    }, 2500);
    return () => {
      if (pollTimerRef.current) window.clearInterval(pollTimerRef.current);
    };
  }, [state.duel.status, state.duel.id, syncDuel, router]);

  // 1-second local countdown tick
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  async function handleStart(solo: boolean) {
    setStarting(true);
    setActionError(null);
    try {
      const res = await fetch(`/api/duels/${state.duel.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "start", solo }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setActionError(data.error ?? "Could not start match.");
        return;
      }
      await syncDuel();
    } finally {
      setStarting(false);
    }
  }

  async function handleRunSample() {
    setRunningSample(true);
    setActionError(null);
    setJudgeStage("RUNNING SAMPLE TESTS…");
    try {
      const res = await fetch(`/api/duels/${state.duel.id}/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = (await res.json()) as JudgePayload;
      if (!res.ok) {
        setActionError(data.error ?? "Run failed.");
      } else {
        setJudgeResult(data);
      }
    } finally {
      setRunningSample(false);
      setJudgeStage(null);
    }
  }

  async function handleSubmitOfficial() {
    setSubmitting(true);
    setActionError(null);
    setJudgeStage("SUBMITTED → JUDGING OFFICIAL SUITE…");
    try {
      const res = await fetch(`/api/duels/${state.duel.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = (await res.json()) as JudgePayload;
      if (!res.ok) {
        setActionError(data.error ?? "Submission rejected.");
      } else {
        setJudgeResult(data);
        await syncDuel();
      }
    } finally {
      setSubmitting(false);
      setJudgeStage(null);
    }
  }

  async function handleForfeit() {
    await fetch(`/api/duels/${state.duel.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "forfeit" }),
    });
    router.push(`/arena/match/${state.duel.id}/results`);
  }

  function copyRoomCode() {
    if (!state.duel.roomCode) return;
    void navigator.clipboard.writeText(state.duel.roomCode);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  const remainingMs = state.duel.expiresAt
    ? Math.max(0, new Date(state.duel.expiresAt).getTime() - nowMs)
    : state.duel.durationSec * 1000;

  // ------------------------------------------------------------------
  // SCREEN A08 — PRIVATE / MATCHMAKING WAITING LOBBY
  // ------------------------------------------------------------------
  if (state.duel.status === "WAITING") {
    const opp = state.opponent;
    return (
      <div className="bg-drafting-grid min-h-screen px-5 py-8 text-[#111111]">
        <div className="mx-auto max-w-[920px]">
          <div className="mb-5 flex items-center justify-between">
            <Link
              href="/arena"
              className="inline-flex items-center gap-1.5 font-mono text-[12px] font-semibold text-[#52525B] hover:text-[#111111]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Leave Lobby
            </Link>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1 font-mono text-[11px] font-semibold text-[#059669]">
              <Wifi className="h-3.5 w-3.5" />
              Live Sync · {rttMs}ms
            </span>
          </div>

          <div className="rounded-2xl border border-[#E5E5E0] bg-white p-7">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EFECE6] pb-5">
              <div>
                <span className="rounded-full border border-[#FED7AA] bg-[#FFF7ED] px-2.5 py-0.5 font-mono text-[10.5px] font-bold uppercase text-[#EA580C]">
                  Screen A08 · {state.duel.mode} Coding Duel Lobby
                </span>
                <h1 className="mt-2 font-display text-[28px] font-bold">
                  Waiting for Challenger…
                </h1>
                <p className="mt-1 text-[14px] text-[#52525B]">
                  Share the room code below so a friend can join from{" "}
                  <strong>/arena</strong>, or launch a timed solo benchmark right
                  now.
                </p>
              </div>

              {state.duel.roomCode && (
                <div className="rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] p-3.5 text-right">
                  <div className="font-mono text-[10px] uppercase text-[#71717A]">
                    Room Invite Code
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="font-mono text-[20px] font-bold tracking-wider text-[#111111]">
                      {state.duel.roomCode}
                    </span>
                    <button
                      type="button"
                      onClick={copyRoomCode}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E5E5E0] bg-white px-2.5 font-mono text-[11px] font-semibold hover:bg-[#EFECE6]"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#059669]" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Host vs Challenger Slots */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5]/60 p-5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10.5px] font-bold uppercase text-[#059669]">
                    Slot 1 · You ({state.me.role})
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#059669]">
                    <span className="h-2 w-2 rounded-full bg-[#10B981]" />
                    Connected
                  </span>
                </div>
                <div className="mt-2 font-display text-[20px] font-bold">
                  @{state.me.handle}
                </div>
                <div className="font-mono text-[12px] text-[#52525B]">
                  {state.me.rating} ELO · Ready
                </div>
              </div>

              <div
                className={`rounded-xl border p-5 ${
                  opp.joined
                    ? opp.presence === "connected"
                      ? "border-[#BFDBFE] bg-[#EFF6FF]/60"
                      : "border-[#FECDD3] bg-[#FFF1F2]/70"
                    : "border-dashed border-[#D4D4CE] bg-[#FAF9F6]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10.5px] font-bold uppercase text-[#71717A]">
                    Slot 2 · Opponent
                  </span>
                  {opp.joined ? (
                    <span
                      className={`inline-flex items-center gap-1 font-mono text-[11px] font-semibold ${
                        opp.presence === "connected"
                          ? "text-[#059669]"
                          : opp.presence === "reconnecting"
                            ? "text-[#D97706]"
                            : "text-[#E11D48]"
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          opp.presence === "connected"
                            ? "bg-[#10B981]"
                            : opp.presence === "reconnecting"
                              ? "bg-[#F59E0B]"
                              : "bg-[#E11D48]"
                        }`}
                      />
                      {opp.presence === "connected"
                        ? "Connected"
                        : opp.presence === "reconnecting"
                          ? "Reconnecting…"
                          : "Disconnected"}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#71717A]">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      Searching…
                    </span>
                  )}
                </div>

                {opp.joined ? (
                  <>
                    <div className="mt-2 font-display text-[20px] font-bold">
                      @{opp.handle}
                    </div>
                    <div className="font-mono text-[12px] text-[#52525B]">
                      {opp.rating} ELO · {opp.status}
                    </div>
                  </>
                ) : (
                  <div className="mt-3 flex items-center gap-2 text-[13px] text-[#71717A]">
                    <Users className="h-4 w-4" />
                    No opponent connected yet
                  </div>
                )}
              </div>
            </div>

            {actionError && (
              <div className="mt-4 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] p-3 font-mono text-[12px] text-[#E11D48]">
                {actionError}
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <div className="font-mono text-[11.5px] text-[#71717A]">
                Problem stays hidden until match starts · 20:00 timer · First Accepted Wins
              </div>
              <div className="flex flex-wrap gap-2.5">
                {opp.joined ? (
                  <button
                    type="button"
                    disabled={starting}
                    onClick={() => handleStart(false)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#F97316] px-5 text-[13.5px] font-semibold text-white hover:bg-[#EA580C] disabled:opacity-60"
                  >
                    {starting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4 fill-current" />}
                    Start 1v1 Duel
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={starting}
                    onClick={() => handleStart(true)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#111111] px-5 text-[13.5px] font-semibold text-white hover:bg-[#27272A] disabled:opacity-60"
                  >
                    {starting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4 fill-current" />}
                    Start Timed Solo Duel Now
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------------
  // SCREENS A09 & A10 — IMMERSIVE LIVE CODING DUEL WORKSPACE (NO DOCK)
  // ------------------------------------------------------------------
  const opp = state.opponent;
  const oppDisconnected = opp.joined && opp.presence === "disconnected";
  const oppReconnecting = opp.joined && opp.presence === "reconnecting";

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#F7F6F3] text-[#111111]">
      {/* 62px Top Competitive HUD (A09 Spec) */}
      <header className="grid h-[62px] shrink-0 grid-cols-12 items-center border-b border-[#E5E5E0] bg-white px-4">
        {/* Left: Current Player + Test Progress */}
        <div className="col-span-4 flex items-center gap-3">
          <div>
            <div className="flex items-center gap-2 font-mono text-[12px] font-bold">
              <span>@{state.me.handle}</span>
              <span className="text-[#71717A]">({state.me.rating})</span>
            </div>
            <div className="mt-1 flex items-center gap-2">
              <div className="h-1.5 w-24 overflow-hidden rounded-full bg-[#EFECE6]">
                <div
                  className="h-full bg-[#F97316] transition-all"
                  style={{
                    width: `${Math.round((state.me.bestPassed / Math.max(1, state.duel.totalTests)) * 100)}%`,
                  }}
                />
              </div>
              <span className="font-mono text-[10.5px] text-[#52525B]">
                {state.me.bestPassed}/{state.duel.totalTests} tests
              </span>
            </div>
          </div>
        </div>

        {/* Center: Server-Synced Countdown + Live Ping */}
        <div className="col-span-4 flex flex-col items-center justify-center">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[#F97316]" />
            <span className="font-mono text-[20px] font-bold tracking-tight text-[#111111]">
              {formatCountdown(remainingMs)}
            </span>
          </div>
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase text-[#71717A]">
            <span>{state.duel.mode} DUEL</span>
            <span>·</span>
            <span
              className={
                syncError
                  ? "font-bold text-[#E11D48]"
                  : "font-semibold text-[#059669]"
              }
            >
              {syncError ? "● Reconnecting" : `● ${rttMs}ms`}
            </span>
          </div>
        </div>

        {/* Right: Opponent Live Progress & Connection Status */}
        <div className="col-span-4 flex items-center justify-end gap-3">
          <div className="text-right">
            <div className="flex items-center justify-end gap-2 font-mono text-[12px] font-bold">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  oppDisconnected
                    ? "bg-[#FFF1F2] text-[#E11D48]"
                    : oppReconnecting
                      ? "bg-[#FFFBEB] text-[#D97706]"
                      : "bg-[#ECFDF5] text-[#059669]"
                }`}
              >
                {oppDisconnected ? (
                  <WifiOff className="h-3 w-3" />
                ) : (
                  <Wifi className="h-3 w-3" />
                )}
                {oppDisconnected
                  ? "Opponent Offline"
                  : oppReconnecting
                    ? "Reconnecting"
                    : "Connected"}
              </span>
              <span>{opp.handle ? `@${opp.handle}` : "Benchmark"}</span>
            </div>
            <div className="mt-0.5 font-mono text-[10.5px] text-[#52525B]">
              {opp.bestPassed}/{state.duel.totalTests} tests · {opp.status}
            </div>
          </div>

          <button
            type="button"
            onClick={handleForfeit}
            title="Forfeit match"
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#E5E5E0] bg-[#FAF9F6] px-2.5 font-mono text-[11px] font-semibold text-[#52525B] hover:border-[#FECDD3] hover:bg-[#FFF1F2] hover:text-[#E11D48]"
          >
            <Flag className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Live Opponent Disconnection Banner (Explicitly requested by user) */}
      {oppDisconnected && (
        <div className="flex items-center justify-center gap-2 border-b border-[#FECDD3] bg-[#FFF1F2] px-4 py-1.5 font-mono text-[11.5px] font-semibold text-[#E11D48]">
          <AlertTriangle className="h-3.5 w-3.5" />
          Opponent @{opp.handle} is currently not connected (last seen{" "}
          {Math.round((opp.lastSeenAgoMs ?? 0) / 1000)}s ago). Your timer and
          submissions remain active.
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-12">
        {/* Left Panel: Problem Statement / Rules / Submissions */}
        <aside className="flex min-h-0 flex-col border-r border-[#E5E5E0] bg-white lg:col-span-5">
          <div className="flex border-b border-[#E5E5E0] px-4 pt-2">
            {(
              [
                ["description", "Description"],
                ["rules", "Rules"],
                ["submissions", `My Submissions (${state.mySubmissions.length})`],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setLeftTab(id)}
                className={`border-b-2 px-3 py-2 font-mono text-[11.5px] font-semibold ${
                  leftTab === id
                    ? "border-[#F97316] text-[#111111]"
                    : "border-transparent text-[#71717A] hover:text-[#111111]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-5">
            {leftTab === "description" && (
              <>
                <div className="flex items-center justify-between">
                  <h1 className="font-display text-[22px] font-bold">
                    {state.problem.title}
                  </h1>
                  <span className="rounded-full border border-[#FED7AA] bg-[#FFF7ED] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase text-[#EA580C]">
                    {state.problem.difficulty}
                  </span>
                </div>
                <div className="mt-1 font-mono text-[11px] text-[#71717A]">
                  {state.problem.topic} · {state.problem.timeLimitMs}ms /{" "}
                  {state.problem.memoryLimitMb}MB
                </div>

                <p className="mt-4 text-[14px] leading-relaxed text-[#27272A]">
                  {state.problem.statement}
                </p>

                <div className="mt-5 space-y-3">
                  <div className="font-mono text-[11px] font-bold uppercase text-[#71717A]">
                    Examples
                  </div>
                  {state.problem.examples.map((ex, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] p-3 font-mono text-[12px]"
                    >
                      <div>
                        <span className="text-[#71717A]">Input:</span> {ex.input}
                      </div>
                      <div className="mt-1">
                        <span className="text-[#71717A]">Output:</span>{" "}
                        <strong>{ex.output}</strong>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-5">
                  <div className="font-mono text-[11px] font-bold uppercase text-[#71717A]">
                    Constraints
                  </div>
                  <ul className="mt-2 space-y-1 font-mono text-[12px] text-[#52525B]">
                    {state.problem.constraints.map((c) => (
                      <li key={c}>• {c}</li>
                    ))}
                  </ul>
                </div>
              </>
            )}

            {leftTab === "rules" && (
              <div className="space-y-3 text-[13.5px] text-[#3F3F46]">
                <div className="flex items-start gap-2 rounded-xl border border-[#FECDD3] bg-[#FFF1F2] p-3.5 text-[#9F1239]">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    <strong>Ranked AI Policy:</strong> AI-generated solutions are
                    strictly prohibited during official duels.
                  </span>
                </div>
                <p>
                  • <strong>First Accepted Wins:</strong> Earliest valid
                  server-received submission passing 100% of sample + hidden
                  tests immediately wins.
                </p>
                <p>
                  • <strong>Isolated Sandbox:</strong> Code executes inside a
                  strict null-prototype VM with a 250ms per-test timeout.
                </p>
              </div>
            )}

            {leftTab === "submissions" && (
              <div className="space-y-2.5">
                {state.mySubmissions.length === 0 ? (
                  <p className="text-[13px] text-[#71717A]">
                    No official submissions yet. Click <strong>Submit Code</strong>{" "}
                    to run against the full hidden test suite.
                  </p>
                ) : (
                  state.mySubmissions.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] p-3 font-mono text-[12px]"
                    >
                      <strong
                        className={
                          s.verdict === "Accepted"
                            ? "text-[#059669]"
                            : "text-[#E11D48]"
                        }
                      >
                        {s.verdict}
                      </strong>
                      <span>
                        {s.passedCount}/{s.totalCount} tests · {s.runtimeMs}ms
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </aside>

        {/* Right Panel: Monaco Editor + Run/Submit & Live Judge Output */}
        <div className="flex min-h-0 flex-col lg:col-span-7">
          <div className="flex h-10 shrink-0 items-center justify-between border-b border-white/10 bg-[#1C1C1F] px-4 font-mono text-[11.5px] text-[#A1A1AA]">
            <span>solution.js · Isolated Node VM</span>
            <span className="text-[#10B981]">● Draft autosaved locally</span>
          </div>

          <div className="min-h-0 flex-1 bg-[#141416]">
            <MonacoEditor
              height="100%"
              defaultLanguage="javascript"
              theme="vs-dark"
              value={code}
              onChange={(val) => handleCodeChange(val ?? "")}
              options={{
                fontSize: 13.5,
                minimap: { enabled: false },
                padding: { top: 12 },
              }}
            />
          </div>

          {/* Bottom Console & Official Action Bar */}
          <div className="shrink-0 border-t border-[#E5E5E0] bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-mono text-[11.5px] font-semibold text-[#52525B]">
                {judgeStage ? (
                  <span className="inline-flex items-center gap-1.5 text-[#F97316]">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    {judgeStage}
                  </span>
                ) : judgeResult ? (
                  <span
                    className={
                      judgeResult.verdict === "Accepted"
                        ? "text-[#059669]"
                        : "text-[#E11D48]"
                    }
                  >
                    {judgeResult.verdict} · {judgeResult.passedCount}/
                    {judgeResult.totalCount} tests ({judgeResult.totalRuntimeMs}
                    ms)
                  </span>
                ) : (
                  "Run sample tests or submit for official judging"
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={runningSample || submitting}
                  onClick={handleRunSample}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] px-4 text-[13px] font-semibold text-[#111111] hover:bg-[#EFECE6] disabled:opacity-50"
                >
                  <Play className="h-3.5 w-3.5" />
                  Run Code
                </button>
                <button
                  type="button"
                  disabled={runningSample || submitting}
                  onClick={handleSubmitOfficial}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#F97316] px-5 text-[13px] font-semibold text-white hover:bg-[#EA580C] disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  Submit Code
                </button>
              </div>
            </div>

            {actionError && (
              <div className="mt-2.5 rounded-lg border border-[#FECDD3] bg-[#FFF1F2] px-3 py-2 font-mono text-[12px] text-[#E11D48]">
                {actionError}
              </div>
            )}

            {judgeResult && judgeResult.outcomes.length > 0 && (
              <div className="mt-3 grid max-h-32 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-3">
                {judgeResult.outcomes.map((o, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start gap-1.5 rounded-lg border p-2 font-mono text-[11px] ${
                      o.passed
                        ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]"
                        : "border-[#FECDD3] bg-[#FFF1F2] text-[#9F1239]"
                    }`}
                  >
                    {o.passed ? (
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#059669]" />
                    ) : (
                      <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E11D48]" />
                    )}
                    <div className="min-w-0 truncate">
                      <div className="font-bold">
                        {o.isHidden ? `${o.group} (Hidden)` : o.name}
                      </div>
                      {!o.isHidden && !o.passed && o.got !== undefined && (
                        <div className="truncate text-[10px]">
                          got {o.got} ≠ {o.expected}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
