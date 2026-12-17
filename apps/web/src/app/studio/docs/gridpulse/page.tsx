import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Bot, Cpu, Zap } from "lucide-react";
import { requireOnboardedPlayer } from "@/lib/session";
import { AppShell } from "@/components/shell/AppShell";

const STARTER_BOT_JS = `function decide(state) {
  const { self, orbs } = state;
  if (self.energy >= 3) return "PULSE";
  if (orbs.length > 0) {
    const [ox, oy] = orbs[0];
    if (ox > self.x) return "MOVE_E";
    if (ox < self.x) return "MOVE_W";
    if (oy > self.y) return "MOVE_S";
    if (oy < self.y) return "MOVE_N";
  }
  return "MOVE_E";
}`;

const STARTER_BOT_PYTHON = `def decide(state: dict) -> str:
    me = state["self"]
    if me["energy"] >= 3:
        return "PULSE"
    orbs = state.get("orbs", [])
    if orbs:
        ox, oy = orbs[0]
        if ox > me["x"]: return "MOVE_E"
        if ox < me["x"]: return "MOVE_W"
        if oy > me["y"]: return "MOVE_S"
        if oy < me["y"]: return "MOVE_N"
    return "MOVE_E"`;

export const dynamic = "force-dynamic";

export default async function GridPulseDocsPage() {
  const player = await requireOnboardedPlayer();

  return (
    <AppShell sectionLabel="Studio / GridPulse Docs" user={player}>
      <div className="mb-4 flex items-center justify-between">
        <Link
          href="/studio"
          className="inline-flex items-center gap-1.5 font-mono text-[12px] font-semibold text-[#52525B] hover:text-[#111111]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Studio
        </Link>
        <Link
          href="/arena/battles"
          className="inline-flex items-center gap-1 font-mono text-[12px] font-semibold text-[#F97316] hover:underline"
        >
          Enter Bot Arena <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <section>
        <div className="font-mono text-[11.5px] font-bold uppercase tracking-widest text-[#2563EB]">
          Screen S19 / Official Game Documentation
        </div>
        <h1 className="mt-1 font-display text-[34px] font-bold tracking-tight text-[#111111]">
          GridPulse — Bot API Reference.
        </h1>
        <p className="mt-1 max-w-[680px] text-[15px] text-[#3F3F46]">
          GridPulse is a deterministic 15×15 territory and energy control game.
          Two autonomous bots compete for 150 ticks on a 180° symmetric map;
          most owned tiles at Tick 150 wins.
        </p>
      </section>

      {/* Core Rules Grid */}
      <section className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-5">
          <Bot className="h-5 w-5 text-[#2563EB]" />
          <h2 className="mt-2 font-display text-[17px] font-bold">
            Actions &amp; Costs
          </h2>
          <ul className="mt-2 space-y-1 font-mono text-[12px] text-[#3F3F46]">
            <li>• <strong>MOVE_N/S/E/W</strong>: 1 tile (0 energy)</li>
            <li>• <strong>DASH_N/S/E/W</strong>: 2 tiles (2 energy)</li>
            <li>• <strong>PULSE</strong>: Claim 3×3 area (3 energy)</li>
            <li>• <strong>WAIT</strong>: Stay in place (0 energy)</li>
          </ul>
        </div>

        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-5">
          <Zap className="h-5 w-5 text-[#10B981]" />
          <h2 className="mt-2 font-display text-[17px] font-bold">
            Energy Economy
          </h2>
          <p className="mt-2 text-[13px] text-[#3F3F46]">
            Bots collect glowing green Energy Orbs (+2 energy each, max 6) that
            spawn symmetrically across the 15×15 arena. Stepping on a tile
            claims it for your side.
          </p>
        </div>

        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-5">
          <Cpu className="h-5 w-5 text-[#F97316]" />
          <h2 className="mt-2 font-display text-[17px] font-bold">
            Sandbox Contract
          </h2>
          <p className="mt-2 text-[13px] text-[#3F3F46]">
            Export a pure <code>decide(state)</code> function returning a valid
            action string within <strong>100ms per tick</strong>. Invalid or
            timed-out actions safely default to <code>WAIT</code>.
          </p>
        </div>
      </section>

      {/* State JSON Schema */}
      <section className="mt-6 rounded-2xl border border-[#E5E5E0] bg-white p-6">
        <h2 className="font-display text-[19px] font-bold">
          Per-Tick <code>state</code> Object
        </h2>
        <pre className="mt-3 overflow-x-auto rounded-xl bg-[#141416] p-4 font-mono text-[12px] leading-relaxed text-[#E4E4E7]">
          <code>{`{
  "tick": 42,
  "maxTicks": 150,
  "gridSize": 15,
  "self": { "id": "A", "x": 4, "y": 7, "energy": 3, "score": 28 },
  "opponent": { "id": "B", "x": 10, "y": 7, "energy": 2, "score": 24 },
  "walls": [[3, 3], [11, 11], ...],
  "orbs": [[7, 7], [5, 9]],
  "territory": [["A", null, ...], ...] // 15x15 matrix of "A" | "B" | null
}`}</code>
        </pre>
      </section>

      {/* Starter Templates */}
      <section className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-5">
          <h3 className="font-display text-[17px] font-bold">
            JavaScript / TypeScript Starter
          </h3>
          <pre className="mt-3 overflow-x-auto rounded-xl bg-[#141416] p-4 font-mono text-[11.5px] leading-relaxed text-[#E4E4E7]">
            <code>{STARTER_BOT_JS}</code>
          </pre>
        </div>
        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-5">
          <h3 className="font-display text-[17px] font-bold">
            Python 3 Starter
          </h3>
          <pre className="mt-3 overflow-x-auto rounded-xl bg-[#141416] p-4 font-mono text-[11.5px] leading-relaxed text-[#E4E4E7]">
            <code>{STARTER_BOT_PYTHON}</code>
          </pre>
        </div>
      </section>
    </AppShell>
  );
}
