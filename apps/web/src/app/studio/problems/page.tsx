import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Code2, Sparkles } from "lucide-react";
import { requireOnboardedPlayer } from "@/lib/session";
import { PRACTICE_PROBLEMS } from "@/lib/problems";
import { AppShell } from "@/components/shell/AppShell";

export const dynamic = "force-dynamic";

export default async function StudioProblemsPage() {
  const player = await requireOnboardedPlayer();

  return (
    <AppShell sectionLabel="Studio / Problems" user={player}>
      <div className="mb-4">
        <Link
          href="/studio"
          className="inline-flex items-center gap-1.5 font-mono text-[12px] font-semibold text-[#52525B] hover:text-[#111111]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Studio
        </Link>
      </div>

      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11.5px] font-bold uppercase tracking-widest text-[#F97316]">
            Screen S02 / Curated Problem Library
          </div>
          <h1 className="mt-1 font-display text-[34px] font-bold tracking-tight text-[#111111]">
            Algorithmic Practice.
          </h1>
          <p className="mt-1 text-[14.5px] text-[#3F3F46]">
            Sharpen your skills for Coding Duels with curated problems, live
            test runners, and 4-level progressive AI hints. Never alters ELO.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FED7AA] bg-[#FFF7ED] px-3 py-1 font-mono text-[11.5px] font-semibold text-[#EA580C]">
          <Sparkles className="h-3.5 w-3.5" />
          Progressive Hints Enabled
        </span>
      </section>

      <section className="mt-6 overflow-hidden rounded-2xl border border-[#E5E5E0] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-[#E5E5E0] bg-[#FAF9F6] font-mono text-[10.5px] uppercase text-[#71717A]">
                <th className="px-5 py-3">Problem</th>
                <th className="px-5 py-3">Topic</th>
                <th className="px-5 py-3">Difficulty</th>
                <th className="px-5 py-3">Tests</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6]">
              {PRACTICE_PROBLEMS.map((p) => (
                <tr key={p.slug} className="hover:bg-[#FAF9F6]">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2.5">
                      <Code2 className="h-4 w-4 text-[#F97316]" />
                      <strong className="font-display text-[15px] text-[#111111]">
                        {p.title}
                      </strong>
                    </div>
                  </td>
                  <td className="px-5 py-4 font-mono text-[12px] text-[#52525B]">
                    {p.topic}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase ${
                        p.difficulty === "Easy"
                          ? "border border-[#A7F3D0] bg-[#ECFDF5] text-[#059669]"
                          : p.difficulty === "Medium"
                            ? "border border-[#FDE68A] bg-[#FFFBEB] text-[#D97706]"
                            : "border border-[#FECDD3] bg-[#FFF1F2] text-[#E11D48]"
                      }`}
                    >
                      {p.difficulty}
                    </span>
                  </td>
                  <td className="px-5 py-4 font-mono text-[12px] text-[#71717A]">
                    {p.testCases.length} cases
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Link
                      href={`/studio/problems/${p.slug}`}
                      className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#111111] px-3 text-[12px] font-semibold text-white hover:bg-[#27272A]"
                    >
                      Solve
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}
