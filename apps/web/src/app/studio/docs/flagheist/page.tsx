import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Flag, Shield, Zap } from "lucide-react";
import { FLAGHEIST_STARTER_JS, FLAGHEIST_STARTER_PYTHON } from "@codearena/game-core";
import { requireOnboardedPlayer } from "@/lib/session";
import { AppShell } from "@/components/shell/AppShell";

export const dynamic = "force-dynamic";

export default async function FlagHeistDocsPage() {
  const player = await requireOnboardedPlayer();

  return (
    <AppShell sectionLabel="Studio / FlagHeist Docs" user={player}>
      <div className="mb-4 flex items-center justify-between">
        <Link
          href="/studio"
          className="inline-flex items-center gap-1.5 font-mono text-[12px] font-semibold text-[#52525B] hover:text-[#111111]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Studio
        </Link>
        <Link
          href="/arena/flagheist"
          className="inline-flex items-center gap-1 font-mono text-[12px] font-semibold text-[#F97316] hover:underline"
        >
          Play FlagHeist Arena <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <section>
        <div className="font-mono text-[11.5px] font-bold uppercase tracking-widest text-[#F97316]">
          Official Game #2 / API Reference
        </div>
        <h1 className="mt-1 font-display text-[34px] font-bold tracking-tight text-[#111111]">
          FlagHeist — Bot API Reference.
        </h1>
        <p className="mt-1 max-w-[680px] text-[15px] text-[#3F3F46]">
          Deterministic 15×15 Capture the Flag. Steal the opponent&apos;s flag
          from their base and bring it home. First to 3 captures (or most
          captures at Tick 150) wins.
        </p>
      </section>

      <section className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-5">
          <Flag className="h-5 w-5 text-[#F97316]" />
          <h2 className="mt-2 font-display text-[17px] font-bold">
            Objectives
          </h2>
          <p className="mt-2 text-[13px] text-[#3F3F46]">
            Team A Base is <code>(1, 7)</code>; Team B Base is <code>(13, 7)</code>.
            Step onto the enemy base to pick up their flag, then return to your
            own base to score.
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-5">
          <Zap className="h-5 w-5 text-[#2563EB]" />
          <h2 className="mt-2 font-display text-[17px] font-bold">
            Actions &amp; Costs
          </h2>
          <ul className="mt-2 space-y-1 font-mono text-[12px] text-[#3F3F46]">
            <li>• <strong>MOVE_N/S/E/W</strong>: 1 tile (0 energy)</li>
            <li>• <strong>DASH_N/S/E/W</strong>: 2 tiles (2 energy)</li>
            <li>• <strong>TAG</strong>: Reset opponent ≤ 2 tiles (2 energy)</li>
            <li>• <strong>WAIT</strong>: +1 energy recharge (max 4)</li>
          </ul>
        </div>

        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-5">
          <Shield className="h-5 w-5 text-[#059669]" />
          <h2 className="mt-2 font-display text-[17px] font-bold">
            Independent Rating
          </h2>
          <p className="mt-2 text-[13px] text-[#3F3F46]">
            FlagHeist maintains its own <code>bot:flagheist:live</code> ELO pool
            completely separate from GridPulse and Coding Duels.
          </p>
        </div>
      </section>

      <section className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-5">
          <h3 className="font-display text-[17px] font-bold">
            JavaScript Starter
          </h3>
          <pre className="mt-3 overflow-x-auto rounded-xl bg-[#141416] p-4 font-mono text-[11.5px] leading-relaxed text-[#E4E4E7]">
            <code>{FLAGHEIST_STARTER_JS}</code>
          </pre>
        </div>
        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-5">
          <h3 className="font-display text-[17px] font-bold">
            Python 3 Starter
          </h3>
          <pre className="mt-3 overflow-x-auto rounded-xl bg-[#141416] p-4 font-mono text-[11.5px] leading-relaxed text-[#E4E4E7]">
            <code>{FLAGHEIST_STARTER_PYTHON}</code>
          </pre>
        </div>
      </section>
    </AppShell>
  );
}
