"use client";

import React from "react";
import { ArrowRight } from "lucide-react";

interface TopBotsStripProps {
  onOpenAuth: () => void;
}

const TOP_BOTS = [
  { rank: "#1", name: "GridMaster v7", elo: "2,840 ELO", lang: "PYTHON", highlight: true },
  { rank: "#2", name: "Territory Hunter v4", elo: "2,796 ELO", lang: "PYTHON", highlight: false },
  { rank: "#3", name: "PulseMatrix v5", elo: "2,742 ELO", lang: "TS", highlight: false },
];

export function TopBotsStrip({ onOpenAuth }: TopBotsStripProps) {
  return (
    <section id="ladder" className="py-4">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-7">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5E5E0] bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="font-display text-[15px] font-bold text-[#111111]">
              Top Ranked Bots
            </span>
            <span className="rounded-full border border-[#E5E5E0] bg-[#F7F6F3] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#71717A]">
              Preview
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {TOP_BOTS.map((bot) => (
              <div
                key={bot.name}
                className="inline-flex items-center gap-2 rounded-lg border border-[#E5E5E0] bg-[#F7F6F3] px-3 py-1.5 text-[13px]"
              >
                <span
                  className={`rounded px-1.5 py-0.5 font-mono text-[11px] font-bold ${
                    bot.highlight
                      ? "bg-[#FFF7ED] text-[#EA580C]"
                      : "bg-white text-[#111111]"
                  }`}
                >
                  {bot.rank}
                </span>
                <strong className="text-[#111111]">{bot.name}</strong>
                <span className="font-mono text-[11.5px] text-[#71717A]">
                  {bot.elo} &middot; {bot.lang}
                </span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={onOpenAuth}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E5E5E0] bg-white px-3.5 text-[12.5px] font-semibold text-[#111111] transition-colors hover:bg-[#FAF9F6]"
          >
            View full ladder
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
