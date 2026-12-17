import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Bot, Code2, ShieldCheck, Trophy } from "lucide-react";
import { db, user, playerRatings, botProjects, matches, eq, desc } from "@codearena/db";
import { getRankTier, RATING_CONFIG } from "@codearena/game-core";

export const dynamic = "force-dynamic";

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const cleanHandle = decodeURIComponent(handle).replace(/^@/, "").toLowerCase();

  const [profile] = await db
    .select({
      id: user.id,
      handle: user.handle,
      countryCode: user.countryCode,
      primaryLanguage: user.primaryLanguage,
      createdAt: user.createdAt,
    })
    .from(user)
    .where(eq(user.handle, cleanHandle))
    .limit(1);

  if (!profile) {
    notFound();
  }

  const [ratings, bots, recentMatches] = await Promise.all([
    db
      .select()
      .from(playerRatings)
      .where(eq(playerRatings.userId, profile.id)),
    // Public portfolio exposes bot metadata ONLY — never private source code
    db
      .select({
        id: botProjects.id,
        name: botProjects.name,
        gameSlug: botProjects.gameSlug,
        language: botProjects.language,
        deployedVersionNumber: botProjects.deployedVersionNumber,
      })
      .from(botProjects)
      .where(eq(botProjects.userId, profile.id))
      .orderBy(desc(botProjects.updatedAt))
      .limit(6),
    db
      .select({
        id: matches.id,
        mode: matches.mode,
        botName: matches.botName,
        opponentLabel: matches.opponentLabel,
        winner: matches.winner,
        scoreA: matches.scoreA,
        scoreB: matches.scoreB,
        eloDelta: matches.eloDelta,
      })
      .from(matches)
      .where(eq(matches.userId, profile.id))
      .orderBy(desc(matches.createdAt))
      .limit(8),
  ]);

  const duel = ratings.find((r) => r.poolId === "coding_duel:standard");
  const botLive = ratings.find((r) => r.poolId === "bot:gridpulse:live");

  const duelTier = getRankTier(
    duel?.rating ?? RATING_CONFIG.initialRating,
    duel?.matchesPlayed ?? 0,
  );
  const botTier = getRankTier(
    botLive?.rating ?? RATING_CONFIG.initialRating,
    botLive?.matchesPlayed ?? 0,
  );

  return (
    <div className="min-h-screen bg-[#F7F6F3] text-[#111111]">
      <header className="sticky top-0 z-30 border-b border-[#E5E5E0] bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[1100px] items-center justify-between px-5">
          <Link
            href="/leaderboard"
            className="inline-flex items-center gap-1.5 font-mono text-[12px] font-semibold text-[#52525B] hover:text-[#111111]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            CodeArena Ladder
          </Link>
          <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#059669]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Public Competitive Portfolio (L07)
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-[1100px] px-5 py-8">
        {/* Identity Header */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5E5E0] bg-white p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#111111] font-display text-[26px] font-bold text-white">
              {(profile.handle ?? "P").slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="font-mono text-[11px] font-bold uppercase text-[#F97316]">
                CodeArena Competitor
              </div>
              <h1 className="font-display text-[30px] font-bold leading-tight">
                @{profile.handle}
              </h1>
              <p className="font-mono text-[12px] text-[#71717A]">
                Region: {profile.countryCode ?? "NG"} &middot; Primary:{" "}
                {profile.primaryLanguage ?? "python"}
              </p>
            </div>
          </div>

          <Link
            href="/arena"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#F97316] px-4 text-[13px] font-semibold text-white hover:bg-[#EA580C]"
          >
            <Trophy className="h-4 w-4" />
            Compete in Arena
          </Link>
        </section>

        {/* Independent Rating Pools */}
        <section className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-[#E5E5E0] bg-white p-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FED7AA] bg-[#FFF7ED] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase text-[#EA580C]">
              <Code2 className="h-3.5 w-3.5" />
              Coding Duels
            </span>
            <div className="mt-3 flex items-baseline gap-2.5">
              <span className="font-display text-[32px] font-bold">
                {duel?.matchesPlayed ? duel.rating : "—"}
              </span>
              <span className="font-display text-[17px] font-semibold text-[#52525B]">
                {duelTier}
              </span>
            </div>
            <div className="mt-1 font-mono text-[12px] text-[#71717A]">
              {duel?.wins ?? 0}W · {duel?.losses ?? 0}L · {duel?.draws ?? 0}D
            </div>
          </div>

          <div className="rounded-2xl border border-[#E5E5E0] bg-white p-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase text-[#2563EB]">
              <Bot className="h-3.5 w-3.5" />
              GridPulse Bot Battles
            </span>
            <div className="mt-3 flex items-baseline gap-2.5">
              <span className="font-display text-[32px] font-bold">
                {botLive?.matchesPlayed ? botLive.rating : "—"}
              </span>
              <span className="font-display text-[17px] font-semibold text-[#2563EB]">
                {botTier}
              </span>
            </div>
            <div className="mt-1 font-mono text-[12px] text-[#71717A]">
              {botLive?.wins ?? 0}W · {botLive?.losses ?? 0}L ·{" "}
              {botLive?.draws ?? 0}D
            </div>
          </div>
        </section>

        {/* Public Bot Projects (Private Source Protected) */}
        <section className="mt-6 rounded-2xl border border-[#E5E5E0] bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[19px] font-bold">
              Autonomous Bot Portfolio
            </h2>
            <span className="font-mono text-[11px] text-[#71717A]">
              Source code protected &middot; Metadata only
            </span>
          </div>
          {bots.length === 0 ? (
            <p className="mt-3 text-[13.5px] text-[#71717A]">
              No bots created yet.
            </p>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {bots.map((b) => (
                <div
                  key={b.id}
                  className="rounded-xl border border-[#E5E5E0] bg-[#FAF9F6] p-4"
                >
                  <div className="font-mono text-[10.5px] font-bold uppercase text-[#2563EB]">
                    {b.gameSlug} · {b.language}
                  </div>
                  <div className="mt-1 font-display text-[16px] font-bold">
                    {b.name}
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-[#71717A]">
                    {b.deployedVersionNumber
                      ? `Deployed v${b.deployedVersionNumber}`
                      : "In Studio"}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Competitive Matches */}
        {recentMatches.length > 0 && (
          <section className="mt-6 rounded-2xl border border-[#E5E5E0] bg-white p-6">
            <h2 className="font-display text-[19px] font-bold">
              Recent Competitive Matches
            </h2>
            <div className="mt-3 divide-y divide-[#EFECE6]">
              {recentMatches.map((m) => (
                <div
                  key={m.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-[13px]"
                >
                  <div>
                    <strong
                      className={
                        m.winner === "A"
                          ? "mr-2 font-mono text-[#059669]"
                          : m.winner === "B"
                            ? "mr-2 font-mono text-[#E11D48]"
                            : "mr-2 font-mono text-[#71717A]"
                      }
                    >
                      {m.winner === "A" ? "WIN" : m.winner === "B" ? "LOSS" : "DRAW"}
                    </strong>
                    <span className="font-semibold">{m.botName}</span> vs{" "}
                    <span className="text-[#52525B]">{m.opponentLabel}</span>
                  </div>
                  <div className="font-mono text-[12px]">
                    <span className="text-[#F97316]">{m.scoreA}</span>–
                    <span className="text-[#2563EB]">{m.scoreB}</span>
                    {m.mode === "ranked" && (
                      <span className="ml-3 font-semibold text-[#52525B]">
                        ({m.eloDelta >= 0 ? `+${m.eloDelta}` : m.eloDelta} ELO)
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
