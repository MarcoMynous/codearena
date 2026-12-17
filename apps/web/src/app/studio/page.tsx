import React from "react";
import Link from "next/link";
import { ArrowRight, Bot, Code2 } from "lucide-react";
import { db, botProjects, eq } from "@codearena/db";
import { requireOnboardedPlayer } from "@/lib/session";
import { AppShell } from "@/components/shell/AppShell";

export const dynamic = "force-dynamic";

export default async function StudioPage() {
  const player = await requireOnboardedPlayer();
  const bots = await db
    .select()
    .from(botProjects)
    .where(eq(botProjects.userId, player.id));

  return (
    <AppShell sectionLabel="Studio" user={player}>
      <div>
        <div className="font-mono text-[11.5px] font-bold uppercase tracking-widest text-[#F97316]">
          Workspace / Develop
        </div>
        <h1 className="mt-1.5 font-display text-[34px] font-bold tracking-tight text-[#111111]">
          The Studio.
        </h1>
        <p className="mt-1 text-[15px] text-[#3F3F46]">
          Learn &rarr; Develop &rarr; Test &rarr; Analyze &rarr; Compete.
        </p>
      </div>

      <div className="mt-7 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FED7AA] bg-[#FFF7ED] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase text-[#EA580C]">
            <Code2 className="h-3.5 w-3.5" />
            Problem Solving
          </span>
          <h2 className="mt-3 font-display text-[22px] font-bold">
            Curated Problem Library
          </h2>
          <p className="mt-1.5 text-[14px] text-[#3F3F46]">
            Self-paced algorithmic challenges with 4-level progressive hints and
            deterministic practice judging (never alters ranked ELO).
          </p>
          <div className="mt-5 font-mono text-[12px] text-[#71717A]">
            Interactive Monaco Practice IDE arrives in Phase 1.3.
          </div>
        </div>

        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase text-[#2563EB]">
            <Bot className="h-3.5 w-3.5" />
            Bot Development · GridPulse
          </span>
          <h2 className="mt-3 font-display text-[22px] font-bold">
            Your Autonomous Bots ({bots.length})
          </h2>
          <div className="mt-4 space-y-2.5">
            {bots.map((bot) => (
              <div
                key={bot.id}
                className="flex items-center justify-between rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] px-4 py-3"
              >
                <div>
                  <strong className="font-display text-[15px] text-[#111111]">
                    {bot.name}
                  </strong>
                  <div className="font-mono text-[11.5px] text-[#71717A]">
                    {bot.gameSlug} &middot; {bot.language} &middot; Draft v1
                  </div>
                </div>
                <Link
                  href="/arena"
                  className="inline-flex items-center gap-1 font-mono text-[12px] font-semibold text-[#111111] hover:text-[#F97316]"
                >
                  Arena <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
