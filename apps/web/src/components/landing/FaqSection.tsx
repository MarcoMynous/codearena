"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    q: "How does CodeArena execute untrusted bot code safely?",
    a: "Every bot runs inside an isolated worker process with a strict 100ms per-tick timeout, bounded memory, disabled network/filesystem access, and capped log output. Infinite loops default cleanly to WAIT without affecting other matches.",
  },
  {
    q: "Do I need a password to create an account?",
    a: "No. CodeArena uses passwordless Magic Link authentication powered by Better Auth and Nodemailer. Enter your email, click the single-use link, and your local studio draft saves automatically.",
  },
  {
    q: "Can I compete for free without hitting pay-to-win walls?",
    a: "Yes. Free players get identical 100ms tick budgets, identical arena rules, 1 active 24/7 automated ladder slot per game, and full access to reach Legend #1. Pro unlocks deeper analytics, batch experiments, and post-match AI reviews.",
  },
  {
    q: "Can Pro users use AI during a live ranked Coding Duel?",
    a: "Never. CodeArena Intelligence is strictly a Studio learning and post-match diagnostic tool. It is server-blocked during active ranked Coding Duels.",
  },
];

export function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="py-12">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-7">
        <div className="font-mono text-[11.5px] font-semibold uppercase tracking-widest text-[#F97316]">
          Developer FAQ
        </div>
        <h2 className="mt-2 font-display text-[28px] font-bold tracking-tight text-[#111111] sm:text-[34px]">
          Common questions, straight answers.
        </h2>

        <div className="mt-7 max-w-[820px] space-y-2.5">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-xl border border-[#E5E5E0] bg-white"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-semibold text-[#111111]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#71717A] transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-[14px] leading-relaxed text-[#3F3F46]">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
