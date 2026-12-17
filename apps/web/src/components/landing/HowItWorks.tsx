import React from "react";

const STEPS = [
  {
    num: "01 / PREPARE",
    title: "Practice & Build in Studio",
    body: "Solve curated algorithmic problems with 4-level progressive hints, or write decide(state) bots in Python, JS, or TS and test them against 3 built-in AI sparring opponents.",
  },
  {
    num: "02 / COMPETE",
    title: "Coding Duels & Bot Battles",
    body: "Enter real-time 1v1 Coding Duels, live Bot Battles, private friend rooms, or register 1 validated bot on the 24/7 automated ELO ladder.",
  },
  {
    num: "03 / GROW",
    title: "Analyze, Rank & Create",
    body: "Inspect tick-by-tick replays, share a free public programmer portfolio, or publish your own deterministic 2D games with @codearena/sdk.",
  },
];

export function HowItWorks() {
  return (
    <section className="py-14">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-7">
        <div className="font-mono text-[11.5px] font-semibold uppercase tracking-widest text-[#F97316]">
          Play First, Sign Up Later
        </div>
        <h2 className="mt-2 font-display text-[28px] font-bold tracking-tight text-[#111111] sm:text-[34px]">
          From first line of code to global rankings in minutes.
        </h2>
        <p className="mt-2.5 max-w-[620px] text-[15px] text-[#3F3F46]">
          No local Docker install, no password forms. Open the browser studio, run
          a starter bot in 10 seconds, and deploy when you are ready to rank.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {STEPS.map((step) => (
            <div
              key={step.num}
              className="rounded-2xl border border-[#E5E5E0] bg-white p-6 transition-transform duration-150 hover:-translate-y-0.5"
            >
              <div className="font-mono text-[11.5px] font-bold text-[#F97316]">
                {step.num}
              </div>
              <h3 className="mt-2.5 font-display text-[19px] font-bold text-[#111111]">
                {step.title}
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-[#3F3F46]">
                {step.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
