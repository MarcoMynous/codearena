import React from "react";
import Link from "next/link";
import { Bot, Code2, Shield, Swords, Users } from "lucide-react";
import { requireOnboardedPlayer } from "@/lib/session";
import { AppShell } from "@/components/shell/AppShell";

export const dynamic = "force-dynamic";

export default async function ArenaPage() {
  const player = await requireOnboardedPlayer();

  return (
    <AppShell sectionLabel="Arena" user={player}>
      <div>
        <div className="font-mono text-[11.5px] font-bold uppercase tracking-widest text-[#F97316]">
          Season 01 / Compete
        </div>
        <h1 className="mt-1.5 font-display text-[34px] font-bold tracking-tight text-[#111111]">
          The Arena.
        </h1>
        <p className="mt-1 text-[15px] text-[#3F3F46]">
          Your algorithms. Your opponents. Your reputation.
        </p>
      </div>

      <div className="mt-7 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FED7AA] bg-[#FFF7ED] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase text-[#EA580C]">
            <Code2 className="h-3.5 w-3.5" />
            Coding Duels
          </span>
          <h2 className="mt-3 font-display text-[24px] font-bold">
            1v1 Real-Time Algorithmic Duels
          </h2>
          <p className="mt-1.5 text-[14px] text-[#3F3F46]">
            First fully accepted submission wins. Live test-case progress,
            deterministic judging, and zero AI assistance in ranked matches.
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase text-[#2563EB]">
            <Bot className="h-3.5 w-3.5" />
            Bot Battles · GridPulse
          </span>
          <h2 className="mt-3 font-display text-[24px] font-bold">
            Autonomous Bot Arenas
          </h2>
          <p className="mt-1.5 text-[14px] text-[#3F3F46]">
            Lock a validated bot version and battle on symmetric 15×15 GridPulse
            boards with identical 100ms per-tick budgets.
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-5">
          <Swords className="h-5 w-5 text-[#F97316]" />
          <h3 className="mt-2.5 font-display text-[17px] font-bold">Ranked</h3>
          <p className="mt-1 text-[13px] text-[#52525B]">
            5 placement matches per pool to establish your Bronze–Legend tier.
          </p>
        </div>
        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-5">
          <Shield className="h-5 w-5 text-[#059669]" />
          <h3 className="mt-2.5 font-display text-[17px] font-bold">Casual</h3>
          <p className="mt-1 text-[13px] text-[#52525B]">
            Compete freely and test strategies without rating pressure.
          </p>
        </div>
        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-5">
          <Users className="h-5 w-5 text-[#2563EB]" />
          <h3 className="mt-2.5 font-display text-[17px] font-bold">Private</h3>
          <p className="mt-1 text-[13px] text-[#52525B]">
            Challenge friends with room codes and shareable invite links.
          </p>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between rounded-xl border border-[#E5E5E0] bg-white px-5 py-4 text-[13.5px]">
        <span className="text-[#52525B]">
          Live matchmaking &amp; WebSocket execution launch in Phase 1.3–1.5.
        </span>
        <Link
          href="/studio"
          className="font-semibold text-[#F97316] hover:underline"
        >
          Prepare in Studio &rarr;
        </Link>
      </div>
    </AppShell>
  );
}
