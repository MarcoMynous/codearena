"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Code2,
  Loader2,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Swords,
  Users,
} from "lucide-react";
import { AppShell } from "@/components/shell/AppShell";

interface CodingDuelConfigClientProps {
  user: {
    handle: string;
    planTier: string;
    primaryLanguage: string;
  };
  duelRating: {
    rating: number;
    matchesPlayed: number;
    tier: string;
  };
}

const FORMATS = [
  {
    id: "ranked",
    label: "Ranked",
    desc: "ELO-rated matchmaking. First fully accepted submission wins.",
    badge: "ELO +/-",
  },
  {
    id: "casual",
    label: "Casual",
    desc: "Real multiplayer duel without rating pressure.",
    badge: "UNRANKED",
  },
  {
    id: "private",
    label: "Private Room",
    desc: "Challenge a friend via shareable link or room code.",
    badge: "INVITE CODE",
  },
] as const;

const LANGUAGES = [
  { id: "python", label: "Python 3", runtime: "CPython 3.12" },
  { id: "javascript", label: "JavaScript", runtime: "Node.js 22" },
  { id: "typescript", label: "TypeScript", runtime: "TS 5.8 · Node 22" },
] as const;

const DUEL_TYPES = [
  { id: "standard", label: "Standard Duel", meta: "20 min · First Accepted Wins", active: true },
  { id: "blitz", label: "Blitz Duel", meta: "10 min · Speed Sprint", active: false },
  { id: "optimization", label: "Optimization", meta: "Runtime & Memory Score", active: false },
  { id: "debugging", label: "Debugging", meta: "Fix Failing Suite", active: false },
] as const;

export function CodingDuelConfigClient({
  user,
  duelRating,
}: CodingDuelConfigClientProps) {
  const router = useRouter();
  const [format, setFormat] = useState<"ranked" | "casual" | "private">("ranked");
  const [language, setLanguage] = useState<string>(user.primaryLanguage || "javascript");
  const [fairPlayAccepted, setFairPlayAccepted] = useState(true);
  const [launching, setLaunching] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  async function handleStartDuel() {
    setLaunching(true);
    setStatusNotice(null);
    try {
      const res = await fetch("/api/duels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: format, language }),
      });
      const data = (await res.json()) as { duelId?: string; error?: string };
      if (!res.ok || !data.duelId) {
        setStatusNotice(data.error ?? "Could not create duel room.");
        return;
      }
      router.push(`/arena/match/${data.duelId}`);
    } catch {
      setStatusNotice("Network error while creating duel.");
    } finally {
      setLaunching(false);
    }
  }

  return (
    <AppShell sectionLabel="Arena / Coding Duels" user={user}>
      <div className="mb-4">
        <Link
          href="/arena"
          className="inline-flex items-center gap-1.5 font-mono text-[12px] font-semibold text-[#52525B] hover:text-[#111111]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Arena
        </Link>
      </div>

      {/* Header */}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11.5px] font-bold uppercase tracking-widest text-[#F97316]">
            Screen A02 / Coding Duel Configuration
          </div>
          <h1 className="mt-1 font-display text-[32px] font-bold tracking-tight text-[#111111]">
            Configure Coding Duel.
          </h1>
          <p className="mt-1 text-[14.5px] text-[#3F3F46]">
            Head-to-head algorithmic problem solving. Earliest valid server-received
            accepted submission wins.
          </p>
        </div>
        <Link
          href="/arena/rules"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E5E5E0] bg-white px-3.5 font-mono text-[12px] font-semibold text-[#111111] hover:bg-[#FAF9F6]"
        >
          <ShieldCheck className="h-4 w-4 text-[#059669]" />
          Official Duel Rules
        </Link>
      </section>

      {/* Two-Column Desktop Layout (A02 Spec) */}
      <section className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column — Configuration Controls */}
        <div className="space-y-5 lg:col-span-8">
          {/* 1. Competition Format */}
          <div className="rounded-2xl border border-[#E5E5E0] bg-white p-6">
            <h2 className="font-display text-[17px] font-bold text-[#111111]">
              1. Competition Format
            </h2>
            <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {FORMATS.map((f) => {
                const active = format === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFormat(f.id)}
                    className={`rounded-xl border p-4 text-left transition-all ${
                      active
                        ? "border-[#F97316] bg-[#FFF7ED]"
                        : "border-[#E5E5E0] bg-[#FAF9F6] hover:bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <strong className="font-display text-[15px] text-[#111111]">
                        {f.label}
                      </strong>
                      <span className="font-mono text-[10px] font-bold text-[#EA580C]">
                        {f.badge}
                      </span>
                    </div>
                    <p className="mt-1 text-[12px] text-[#52525B]">{f.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Duel Type */}
          <div className="rounded-2xl border border-[#E5E5E0] bg-white p-6">
            <h2 className="font-display text-[17px] font-bold text-[#111111]">
              2. Duel Type
            </h2>
            <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {DUEL_TYPES.map((dt) => (
                <div
                  key={dt.id}
                  className={`flex items-center justify-between rounded-xl border p-4 ${
                    dt.active
                      ? "border-[#111111] bg-[#FAF9F6]"
                      : "border-[#E5E5E0] bg-white/60 opacity-65"
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <strong className="font-display text-[15px] text-[#111111]">
                        {dt.label}
                      </strong>
                      {dt.active ? (
                        <CheckCircle2 className="h-4 w-4 text-[#059669]" />
                      ) : (
                        <Lock className="h-3.5 w-3.5 text-[#71717A]" />
                      )}
                    </div>
                    <div className="mt-0.5 font-mono text-[11.5px] text-[#71717A]">
                      {dt.meta}
                    </div>
                  </div>
                  {!dt.active && (
                    <span className="rounded-full border border-[#E5E5E0] bg-[#EFECE6] px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase text-[#71717A]">
                      Phase 2
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 3. Language */}
          <div className="rounded-2xl border border-[#E5E5E0] bg-white p-6">
            <h2 className="font-display text-[17px] font-bold text-[#111111]">
              3. Programming Language
            </h2>
            <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {LANGUAGES.map((lang) => {
                const active = language === lang.id;
                return (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => setLanguage(lang.id)}
                    className={`rounded-xl border p-3.5 text-left transition-colors ${
                      active
                        ? "border-[#111111] bg-[#111111] text-white"
                        : "border-[#E5E5E0] bg-[#FAF9F6] text-[#111111] hover:bg-white"
                    }`}
                  >
                    <div className="font-display text-[15px] font-bold">
                      {lang.label}
                    </div>
                    <div
                      className={`mt-0.5 font-mono text-[11px] ${
                        active ? "text-[#A1A1AA]" : "text-[#71717A]"
                      }`}
                    >
                      {lang.runtime}
                    </div>
                  </button>
                );
              })}
            </div>

            {format === "ranked" && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#FED7AA] bg-[#FFF7ED] p-3.5 text-[12.5px] text-[#9A3412]">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#EA580C]" />
                <span>
                  <strong>Adaptive Ranked Selection:</strong> Ranked challenges
                  are selected automatically by rating band to ensure fair and
                  balanced competition.
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right Sticky Summary Card (A02 Spec) */}
        <div className="lg:col-span-4">
          <div className="sticky top-20 rounded-2xl border border-[#E5E5E0] bg-white p-6">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FED7AA] bg-[#FFF7ED] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase text-[#EA580C]">
                <Code2 className="h-3.5 w-3.5" />
                Duel Summary
              </span>
              <span className="font-mono text-[11px] text-[#71717A]">
                20m · Standard
              </span>
            </div>

            <dl className="mt-4 space-y-2.5 border-y border-[#EFECE6] py-4 font-mono text-[12.5px]">
              <div className="flex justify-between">
                <dt className="text-[#71717A]">Format</dt>
                <dd className="font-bold uppercase text-[#111111]">{format}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#71717A]">Language</dt>
                <dd className="font-bold capitalize text-[#111111]">{language}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#71717A]">Difficulty</dt>
                <dd className="font-bold text-[#111111]">Adaptive</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#71717A]">Your Rating</dt>
                <dd className="font-bold text-[#EA580C]">
                  {duelRating.tier === "Unranked"
                    ? `Unranked (${duelRating.matchesPlayed}/5)`
                    : `${duelRating.rating} · ${duelRating.tier}`}
                </dd>
              </div>
            </dl>

            <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-[12px] text-[#3F3F46]">
              <input
                type="checkbox"
                checked={fairPlayAccepted}
                onChange={(e) => setFairPlayAccepted(e.target.checked)}
                className="mt-0.5 accent-[#F97316]"
              />
              <span>
                I confirm my solution will be written without AI generation in
                accordance with{" "}
                <Link href="/arena/rules" className="underline">
                  Ranked Fair Play
                </Link>
                .
              </span>
            </label>

            <button
              type="button"
              disabled={!fairPlayAccepted || launching}
              onClick={handleStartDuel}
              className="mt-5 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-[#F97316] text-[13.5px] font-semibold text-white transition-colors hover:bg-[#EA580C] disabled:opacity-50"
            >
              {launching ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating Duel…
                </>
              ) : (
                <>
                  <Swords className="h-4 w-4" />
                  {format === "private" ? "Create Private Room" : "Find an Opponent"}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <Link
              href="/studio/problems"
              className="mt-2.5 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] text-[13px] font-semibold text-[#111111] hover:bg-[#EFECE6]"
            >
              Practice in Problem Library
            </Link>

            {statusNotice && (
              <div className="mt-3.5 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-3 text-[12px] text-[#1E40AF]">
                {statusNotice}
              </div>
            )}

            <div className="mt-4 flex items-center gap-2 font-mono text-[11px] text-[#71717A]">
              <Users className="h-3.5 w-3.5" />
              Live opponent test progress · Zero pay-to-win
            </div>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
