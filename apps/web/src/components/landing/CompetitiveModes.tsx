import React from "react";

const MODES = [
  {
    badge: "CORE · LIVE",
    badgeClass: "bg-[#FFF7ED] text-[#EA580C] border-[#FED7AA]",
    meta: "15×15 Grid · 150 Ticks",
    title: "GridPulse Bot Battles",
    body: "Collect energy orbs, leap across walls with DASH, and trigger 3×3 PULSE bursts to overwrite enemy territory. Compete live or on the 24/7 automated ladder.",
  },
  {
    badge: "CORE · 1V1",
    badgeClass: "bg-[#EFECE6] text-[#111111] border-[#E5E5E0]",
    meta: "20 Min · Live Test Progress",
    title: "Real-Time Coding Duels",
    body: "Two programmers receive the same algorithmic challenge simultaneously. First fully accepted submission wins with deterministic automated grading.",
  },
  {
    badge: "TEAMS · PHASE 2",
    badgeClass: "bg-[#EFF6FF] text-[#2563EB] border-[#BFDBFE]",
    meta: "21×21 Grid · 64B Signals",
    title: "3v3 Squads & FlagHeist",
    body: "Coordinate 3-bot squads using shared 64-byte JSON team signals every tick, plus Capture the Flag arenas built on the same pluggable engine.",
  },
  {
    badge: "CREATOR · SDK",
    badgeClass: "bg-[#ECFDF5] text-[#059669] border-[#A7F3D0]",
    meta: "@codearena/sdk",
    title: "Community Game Creator",
    body: "Author custom rules and declarative 2D render layers in TypeScript, pass automated determinism checks, and launch your own community ladder.",
  },
];

export function CompetitiveModes() {
  return (
    <section id="modes" className="py-12">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-7">
        <div className="font-mono text-[11.5px] font-semibold uppercase tracking-widest text-[#F97316]">
          Two Equal Competitive Pillars
        </div>
        <h2 className="mt-2 font-display text-[28px] font-bold tracking-tight text-[#111111] sm:text-[34px]">
          Four ways to test your engineering skill.
        </h2>

        <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2">
          {MODES.map((m) => (
            <div
              key={m.title}
              className="rounded-2xl border border-[#E5E5E0] bg-white p-6"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <span
                  className={`rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase ${m.badgeClass}`}
                >
                  {m.badge}
                </span>
                <span className="font-mono text-[11.5px] text-[#71717A]">
                  {m.meta}
                </span>
              </div>
              <h3 className="font-display text-[19px] font-bold text-[#111111]">
                {m.title}
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-[#3F3F46]">
                {m.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
