import React from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowRight, Code2, RotateCcw, Trophy } from "lucide-react";
import { db, codingDuels, duelSubmissions, eq, and, desc } from "@codearena/db";
import { requireOnboardedPlayer } from "@/lib/session";
import { getDuelProblem } from "@/lib/duel-catalog";
import { AppShell } from "@/components/shell/AppShell";

export const dynamic = "force-dynamic";

export default async function DuelResultsPage({
  params,
}: {
  params: Promise<{ matchId: string }>;
}) {
  const player = await requireOnboardedPlayer();
  const { matchId } = await params;

  const [duel] = await db
    .select()
    .from(codingDuels)
    .where(eq(codingDuels.id, matchId))
    .limit(1);

  if (!duel) {
    notFound();
  }

  const isHost = duel.hostUserId === player.id;
  const isGuest = duel.guestUserId === player.id;
  if (!isHost && !isGuest) {
    redirect("/arena");
  }

  const mySubs = await db
    .select()
    .from(duelSubmissions)
    .where(
      and(
        eq(duelSubmissions.duelId, duel.id),
        eq(duelSubmissions.userId, player.id),
      ),
    )
    .orderBy(desc(duelSubmissions.submittedAt))
    .limit(10);

  const problem = getDuelProblem(duel.problemSlug);
  const myDelta = isHost ? duel.hostEloDelta : duel.guestEloDelta;
  const myRatingBefore = isHost ? duel.hostRatingBefore : duel.guestRatingBefore;
  const myRatingAfter = Math.max(100, myRatingBefore + myDelta);

  const outcome: "VICTORY" | "DEFEAT" | "DRAW" =
    duel.winnerUserId === player.id
      ? "VICTORY"
      : duel.winnerUserId === "DRAW" || !duel.winnerUserId
        ? "DRAW"
        : "DEFEAT";

  const latestSub = mySubs[0] ?? null;

  return (
    <AppShell sectionLabel="Arena / Duel Results" user={player}>
      {/* A13 Verdict Hero */}
      <section
        className={`rounded-2xl border p-7 ${
          outcome === "VICTORY"
            ? "border-[#A7F3D0] bg-[#ECFDF5]"
            : outcome === "DEFEAT"
              ? "border-[#FECDD3] bg-[#FFF1F2]"
              : "border-[#E5E5E0] bg-white"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#52525B]">
              Screen A13 · {duel.mode} Coding Duel Finalized
            </span>
            <h1
              className={`mt-1 font-display text-[38px] font-bold leading-none ${
                outcome === "VICTORY"
                  ? "text-[#059669]"
                  : outcome === "DEFEAT"
                    ? "text-[#E11D48]"
                    : "text-[#111111]"
              }`}
            >
              {outcome}
            </h1>
            <p className="mt-2 text-[14.5px] text-[#27272A]">
              {duel.winReason ?? "Match completed."}
            </p>
          </div>

          {duel.mode === "ranked" && (
            <div className="rounded-2xl border border-black/10 bg-white/90 px-5 py-3.5 text-right font-mono">
              <div className="text-[10.5px] uppercase text-[#71717A]">
                Coding Duel ELO
              </div>
              <div className="mt-0.5 font-display text-[24px] font-bold text-[#111111]">
                {myRatingBefore} &rarr; {myRatingAfter}
              </div>
              <div
                className={`text-[12.5px] font-bold ${
                  myDelta >= 0 ? "text-[#059669]" : "text-[#E11D48]"
                }`}
              >
                {myDelta >= 0 ? `+${myDelta}` : myDelta} ELO
              </div>
            </div>
          )}
        </div>

        {/* 4 Post-Match Actions (A13 Spec) */}
        <div className="mt-6 flex flex-wrap gap-2.5">
          <Link
            href="/arena/duels"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#F97316] px-5 text-[13.5px] font-semibold text-white hover:bg-[#EA580C]"
          >
            <RotateCcw className="h-4 w-4" />
            Find Next Match
          </Link>
          <Link
            href={`/studio/problems/${problem.slug}`}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#111111] px-4 text-[13.5px] font-semibold text-white hover:bg-[#27272A]"
          >
            <Code2 className="h-4 w-4" />
            Retry in Studio
          </Link>
          <Link
            href="/leaderboard"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#E5E5E0] bg-white px-4 text-[13.5px] font-semibold text-[#111111] hover:bg-[#FAF9F6]"
          >
            <Trophy className="h-4 w-4 text-[#F97316]" />
            View Ladder
          </Link>
          <Link
            href="/arena"
            className="inline-flex h-10 items-center gap-1 rounded-xl border border-[#E5E5E0] bg-white px-4 text-[13.5px] font-semibold text-[#111111] hover:bg-[#FAF9F6]"
          >
            Arena Lobby <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* Side-by-Side Match Summary + A14 Solution Review */}
      <section className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-6 lg:col-span-5">
          <h2 className="font-display text-[19px] font-bold">
            Competitor Breakdown
          </h2>
          <div className="mt-4 space-y-3 font-mono text-[12.5px]">
            <div className="flex items-center justify-between rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] p-3.5">
              <div>
                <strong className="text-[#111111]">@{duel.hostHandle}</strong>
                <div className="text-[11px] text-[#71717A]">
                  Host · {duel.hostRatingBefore} ELO
                </div>
              </div>
              <div className="text-right">
                <strong className="text-[#F97316]">
                  {duel.hostBestPassed}/{duel.totalTests} tests
                </strong>
                <div className="text-[11px] text-[#52525B]">{duel.hostStatus}</div>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] p-3.5">
              <div>
                <strong className="text-[#111111]">
                  {duel.guestHandle
                    ? `@${duel.guestHandle}`
                    : "CodeArena Benchmark"}
                </strong>
                <div className="text-[11px] text-[#71717A]">
                  Challenger · {duel.guestRatingBefore} ELO
                </div>
              </div>
              <div className="text-right">
                <strong className="text-[#2563EB]">
                  {duel.guestBestPassed}/{duel.totalTests} tests
                </strong>
                <div className="text-[11px] text-[#52525B]">
                  {duel.guestStatus}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-4">
            <div className="font-mono text-[10.5px] font-bold uppercase text-[#2563EB]">
              Reference Algorithm Insight (A14)
            </div>
            <div className="mt-1 font-display text-[15px] font-bold text-[#111111]">
              {problem.title}
            </div>
            <div className="mt-0.5 font-mono text-[12px] text-[#1E3A8A]">
              {problem.referenceComplexity}
            </div>
          </div>
        </div>

        {/* Immutable Submitted Code & Submission Timeline */}
        <div className="rounded-2xl border border-[#E5E5E0] bg-white p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[19px] font-bold">
              Your Submitted Solution (Read-Only)
            </h2>
            <span className="font-mono text-[11px] text-[#71717A]">
              {mySubs.length} official submission{mySubs.length === 1 ? "" : "s"}
            </span>
          </div>

          {latestSub ? (
            <>
              <div className="mt-3 flex items-center justify-between rounded-t-xl bg-[#1C1C1F] px-4 py-2 font-mono text-[11.5px] text-[#A1A1AA]">
                <span>solution.js</span>
                <span
                  className={
                    latestSub.verdict === "Accepted"
                      ? "font-bold text-[#10B981]"
                      : "font-bold text-[#F43F5E]"
                  }
                >
                  {latestSub.verdict} · {latestSub.passedCount}/
                  {latestSub.totalCount} ({latestSub.runtimeMs}ms)
                </span>
              </div>
              <pre className="max-h-72 overflow-auto rounded-b-xl bg-[#141416] p-4 font-mono text-[12px] leading-relaxed text-[#E4E4E7]">
                <code>{latestSub.sourceCode}</code>
              </pre>
            </>
          ) : (
            <p className="mt-3 text-[13.5px] text-[#71717A]">
              No official code submissions were recorded in this match.
            </p>
          )}
        </div>
      </section>
    </AppShell>
  );
}
