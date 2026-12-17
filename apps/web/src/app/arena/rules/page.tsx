import React from "react";
import Link from "next/link";
import { ArrowLeft, Bot, Code2, Scale, ShieldCheck } from "lucide-react";
import { requireOnboardedPlayer } from "@/lib/session";
import { AppShell } from "@/components/shell/AppShell";

export const dynamic = "force-dynamic";

export default async function ArenaRulesPage() {
  const player = await requireOnboardedPlayer();

  return (
    <AppShell sectionLabel="Arena / Rules" user={player}>
      <div className="mb-4">
        <Link
          href="/arena"
          className="inline-flex items-center gap-1.5 font-mono text-[12px] font-semibold text-[#52525B] hover:text-[#111111]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Arena
        </Link>
      </div>

      <section>
        <div className="font-mono text-[11.5px] font-bold uppercase tracking-widest text-[#F97316]">
          Screen A16 / Competition Integrity
        </div>
        <h1 className="mt-1 font-display text-[34px] font-bold tracking-tight text-[#111111]">
          Competition Rules &amp; Fair Play.
        </h1>
        <p className="mt-1 max-w-[680px] text-[15px] text-[#3F3F46]">
          Every official match on CodeArena runs under deterministic,
          server-authoritative rules. Free, Pro, and Creator accounts compete on
          completely equal footing.
        </p>
      </section>

      <section className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-6">
          <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-[#EA580C]">
            <Code2 className="h-4 w-4" />
            Coding Duels
          </div>
          <h2 className="mt-2 font-display text-[20px] font-bold">
            First Fully Accepted Solution Wins
          </h2>
          <ul className="mt-3 space-y-2 text-[13.5px] text-[#3F3F46]">
            <li>
              • Winner is determined by earliest server-received timestamp of a
              100% accepted submission.
            </li>
            <li>
              • Live opponent test-case progress is visible; opponent source code
              and hidden tests remain private.
            </li>
            <li>
              • <strong>AI Policy:</strong> AI-generated solutions are strictly
              prohibited in Ranked Duels. Progressive AI coaching is permitted in
              Studio practice.
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-6">
          <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-[#2563EB]">
            <Bot className="h-4 w-4" />
            Autonomous Bot Battles
          </div>
          <h2 className="mt-2 font-display text-[20px] font-bold">
            Deterministic &amp; Version-Locked
          </h2>
          <ul className="mt-3 space-y-2 text-[13.5px] text-[#3F3F46]">
            <li>
              • 15×15 symmetric GridPulse map generated from a shared seed for
              150 ticks.
            </li>
            <li>
              • Identical 100ms per-tick execution budget across all membership
              tiers.
            </li>
            <li>
              • Selected bot versions are immutable once matched; editing drafts
              in Studio never alters active matches.
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-6">
          <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-[#059669]">
            <Scale className="h-4 w-4" />
            Independent ELO Pools
          </div>
          <h2 className="mt-2 font-display text-[20px] font-bold">
            Transparent Rating Math (K=32)
          </h2>
          <p className="mt-2 text-[13.5px] text-[#3F3F46]">
            Coding Duels, Live Bot Battles, and 24/7 Automated Bot Ladders are
            never averaged together. Complete <strong>5 placement matches</strong>{" "}
            in a pool to establish your rank tier (Bronze → Legend).
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-6">
          <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-[#111111]">
            <ShieldCheck className="h-4 w-4 text-[#059669]" />
            Never Pay-to-Win Guarantee
          </div>
          <p className="mt-2 text-[13.5px] text-[#3F3F46]">
            Paid memberships never grant extra duel time, extra bot energy,
            higher per-tick compute, easier matchmaking, or hidden test cases. A
            Free competitor can reach Legend #1.
          </p>
        </div>
      </section>
    </AppShell>
  );
}
