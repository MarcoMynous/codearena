"use client";

import React from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Trophy } from "lucide-react";
import { InteractiveShowcase } from "./InteractiveShowcase";

interface HeroProps {
  onOpenAuth: () => void;
}

const SPECS = [
  { value: "100ms", label: "Hard per-tick sandbox timeout" },
  { value: "100%", label: "Deterministic seeded replays" },
  { value: "Py · JS · TS", label: "First-class starter templates" },
  { value: "0 Passwords", label: "Better Auth Magic Link sign-in" },
];

export function Hero({ onOpenAuth }: HeroProps) {
  const reduced = useReducedMotion();

  return (
    <section id="arena" className="pb-12 pt-12 sm:pt-16">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-7">
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="mx-auto max-w-[780px] text-center"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#059669]">
            <span className="h-2 w-2 rounded-full bg-[#10B981]" />
            Season 01 · Coding Duels &amp; Autonomous Bot Battles
          </div>

          <h1 className="mt-5 font-display text-[38px] font-bold leading-[1.06] tracking-tight text-[#111111] sm:text-[54px]">
            Outcode rivals. Let your bots compete{" "}
            <span className="text-[#F97316]">24/7</span>.
          </h1>

          <p className="mx-auto mt-4 max-w-[640px] text-[16px] leading-relaxed text-[#3F3F46] sm:text-[17px]">
            Compete head-to-head in real-time algorithmic Coding Duels or program
            autonomous agents in Python, JavaScript, and TypeScript to battle
            inside deterministic arenas and climb independent ELO ladders.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#F97316] px-6 text-[14px] font-semibold text-white shadow-sm transition-colors hover:bg-[#EA580C]"
            >
              Launch Studio Free
              <ArrowRight className="h-4 w-4" />
            </button>
            <a
              href="#ladder"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#E5E5E0] bg-white px-5 text-[14px] font-semibold text-[#111111] transition-colors hover:bg-[#FAF9F6]"
            >
              <Trophy className="h-4 w-4 text-[#F97316]" />
              View Ranked Ladder
            </a>
          </div>
        </motion.div>

        <InteractiveShowcase />

        {/* Platform Specs Strip */}
        <div className="mt-5 grid grid-cols-2 gap-3.5 lg:grid-cols-4">
          {SPECS.map((spec) => (
            <div
              key={spec.value}
              className="rounded-xl border border-[#E5E5E0] bg-white px-4 py-3.5"
            >
              <div className="font-mono text-[18px] font-bold text-[#111111]">
                {spec.value}
              </div>
              <p className="mt-0.5 text-[12.5px] text-[#71717A]">{spec.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
