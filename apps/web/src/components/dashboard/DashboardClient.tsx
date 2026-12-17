"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Circle,
  Code2,
  LogOut,
  Trophy,
} from "lucide-react";
import { authClient } from "@codearena/auth/client";
import { BrandLogo } from "@/components/landing/BrandLogo";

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
}

export function DashboardClient({ user, starterBot }: DashboardClientProps) {
  const router = useRouter();

  const handleSignOut = async () => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };

  const milestones = [
    { label: "Create your Arena identity", done: true },
    { label: "Complete your first coding practice problem", done: false },
    { label: "Build and test your first autonomous bot", done: Boolean(starterBot) },
    { label: "Complete your first competitive match", done: false },
  ];
  const completedCount = milestones.filter((m) => m.done).length;

  return (
    <div className="bg-drafting-grid min-h-screen pb-28">
      {/* Top Utility Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E5E5E0] bg-[#F7F6F3]/90 backdrop-blur-md">
        <div className="mx-auto flex h-[58px] max-w-[1280px] items-center justify-between px-5 sm:px-8">
          <div className="inline-flex items-center gap-2.5 font-display text-[17px] font-bold">
            <BrandLogo size={22} />
            <span>CodeArena</span>
            <span className="font-mono text-[11.5px] font-medium text-[#71717A]">
              / Overview
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-full border border-[#E5E5E0] bg-white px-2.5 py-1 font-mono text-[11px] font-semibold uppercase text-[#3F3F46]">
              {user.planTier} TIER
            </span>
            <span className="rounded-full border border-[#E5E5E0] bg-white px-3 py-1 font-mono text-[12px] font-semibold text-[#111111]">
              @{user.handle}
            </span>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E5E5E0] bg-white px-3 text-[12.5px] font-semibold text-[#3F3F46] hover:bg-[#FAF9F6] hover:text-[#111111]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] px-5 pt-8 sm:px-8">
        {/* Welcome Header */}
        <section>
          <div className="font-mono text-[11.5px] font-bold uppercase tracking-widest text-[#F97316]">
            Season 01 / Overview
          </div>
          <h1 className="mt-1.5 font-display text-[32px] font-bold tracking-tight text-[#111111] sm:text-[38px]">
            Welcome to CodeArena, @{user.handle}.
          </h1>
          <p className="mt-1.5 max-w-[640px] text-[15px] text-[#3F3F46]">
            Your competitive programming journey starts here. Solve your first
            challenge, train your first bot, and discover what your code can do.
          </p>
        </section>

        {/* Getting Started Milestones */}
        <section className="mt-7 rounded-2xl border border-[#E5E5E0] bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-[19px] font-bold text-[#111111]">
              Getting Started
            </h2>
            <span className="font-mono text-[12px] font-semibold text-[#059669]">
              {completedCount} of {milestones.length} milestones completed
            </span>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {milestones.map((m) => (
              <div
                key={m.label}
                className={`flex items-start gap-2.5 rounded-xl border p-3.5 text-[13px] ${
                  m.done
                    ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]"
                    : "border-[#E5E5E0] bg-[#FAF9F6] text-[#3F3F46]"
                }`}
              >
                {m.done ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
                ) : (
                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-[#A1A1AA]" />
                )}
                <span className="font-medium">{m.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Two Equal Competitive Pillars */}
        <section className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Coding Duels */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#E5E5E0] bg-white p-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FED7AA] bg-[#FFF7ED] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase text-[#EA580C]">
                  <Code2 className="h-3.5 w-3.5" />
                  Coding Duels
                </span>
                <span className="font-mono text-[11.5px] text-[#71717A]">
                  UNRANKED · 0/5 PLACEMENTS
                </span>
              </div>
              <h2 className="mt-4 font-display text-[26px] font-bold text-[#111111]">
                Outcode your opponent.
              </h2>
              <p className="mt-1.5 text-[14px] text-[#3F3F46]">
                Compete against other programmers in real-time algorithmic
                challenges. First fully accepted solution wins.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <button
                type="button"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#F97316] px-5 text-[13.5px] font-semibold text-white hover:bg-[#EA580C]"
              >
                Find First Duel
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                className="inline-flex h-10 items-center rounded-xl border border-[#E5E5E0] bg-white px-4 text-[13.5px] font-semibold text-[#111111] hover:bg-[#FAF9F6]"
              >
                Start Practice
              </button>
            </div>
          </div>

          {/* Bot Battles */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#E5E5E0] bg-white p-6">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase text-[#2563EB]">
                  <Bot className="h-3.5 w-3.5" />
                  Bot Battles · GridPulse
                </span>
                <span className="font-mono text-[11.5px] text-[#71717A]">
                  UNRANKED · 0/5 PLACEMENTS
                </span>
              </div>
              <h2 className="mt-4 font-display text-[26px] font-bold text-[#111111]">
                Let your code fight.
              </h2>
              <p className="mt-1.5 text-[14px] text-[#3F3F46]">
                Build autonomous bots in {user.primaryLanguage} and compete
                inside deterministic GridPulse arenas.
              </p>
              {starterBot && (
                <div className="mt-4 rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] px-4 py-3 font-mono text-[12px] text-[#3F3F46]">
                  Starter bot ready:{" "}
                  <strong className="text-[#111111]">{starterBot.name}</strong>{" "}
                  ({starterBot.language} · Draft v1)
                </div>
              )}
            </div>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <button
                type="button"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#111111] px-5 text-[13.5px] font-semibold text-white hover:bg-[#27272A]"
              >
                Open Bot Studio
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E5E5E0] bg-white px-4 text-[13.5px] font-semibold text-[#111111] hover:bg-[#FAF9F6]"
              >
                <Trophy className="h-4 w-4 text-[#F97316]" />
                View Ladder
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Bottom-Center Floating Navigation Dock */}
      <nav
        aria-label="Application navigation"
        className="fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/15 bg-[#111111]/92 p-1.5 shadow-2xl backdrop-blur-md"
      >
        <span className="rounded-full bg-white/15 px-3.5 py-2 text-[12.5px] font-semibold text-white">
          Overview
        </span>
        <span className="rounded-full px-3.5 py-2 text-[12.5px] font-semibold text-[#A1A1AA]">
          Studio
        </span>
        <span className="rounded-full px-3.5 py-2 text-[12.5px] font-semibold text-[#A1A1AA]">
          Arena
        </span>
        <span className="rounded-full px-3.5 py-2 text-[12.5px] font-semibold text-[#A1A1AA]">
          Ladder
        </span>
        <span className="rounded-full bg-[#F97316] px-4 py-2 text-[12.5px] font-semibold text-white">
          Quick Play
        </span>
      </nav>
    </div>
  );
}
