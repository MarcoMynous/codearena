import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Circle,
  GraduationCap,
  Sparkles,
} from "lucide-react";
import { db, userMissionProgress, userCertificates, eq } from "@codearena/db";
import { requireOnboardedPlayer } from "@/lib/session";
import { COURSE_TRACKS } from "@/lib/courses";
import { AppShell } from "@/components/shell/AppShell";

export const dynamic = "force-dynamic";

export default async function CoursesCatalogPage() {
  const player = await requireOnboardedPlayer();

  const [progressRows, certRows] = await Promise.all([
    db
      .select()
      .from(userMissionProgress)
      .where(eq(userMissionProgress.userId, player.id)),
    db
      .select()
      .from(userCertificates)
      .where(eq(userCertificates.userId, player.id)),
  ]);

  const completedKeySet = new Set(
    progressRows.map((p) => `${p.trackSlug}:${p.missionSlug}`),
  );
  const totalXp = progressRows.reduce((sum, r) => sum + r.xpEarned, 0);
  const certByTrack = new Map(certRows.map((c) => [c.trackSlug, c]));

  return (
    <AppShell sectionLabel="Studio / Courses" user={player}>
      {/* Header */}
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[11.5px] font-bold uppercase tracking-widest text-[#F97316]">
            Phase 3 / Guided Skill Tracks
          </div>
          <h1 className="mt-1 font-display text-[36px] font-bold tracking-tight text-[#111111]">
            Interactive Courses.
          </h1>
          <p className="mt-1 max-w-[660px] text-[15px] text-[#3F3F46]">
            Master autonomous bot engineering through deterministic seeded
            missions, progressive hints, and verifiable track certificates.
            Course XP never modifies competitive ELO.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-[#E5E5E0] bg-white px-4 py-2.5 font-mono text-[12px]">
          <span className="inline-flex items-center gap-1 font-bold text-[#D97706]">
            <Sparkles className="h-3.5 w-3.5" />
            {totalXp} Course XP
          </span>
          <span className="text-[#E5E5E0]">|</span>
          <span className="text-[#52525B]">
            {progressRows.length} / 9 Missions · {certRows.length} Cert
            {certRows.length === 1 ? "" : "s"}
          </span>
        </div>
      </section>

      {/* 3 Skill Tracks */}
      <div className="mt-7 space-y-6">
        {COURSE_TRACKS.map((track) => {
          const doneCount = track.missions.filter((m) =>
            completedKeySet.has(`${track.slug}:${m.slug}`),
          ).length;
          const pct = Math.round((doneCount / track.missions.length) * 100);
          const cert = certByTrack.get(track.slug);

          return (
            <section
              key={track.slug}
              className="rounded-2xl border border-[#E5E5E0] bg-white p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase"
                      style={{
                        backgroundColor: `${track.accent}18`,
                        color: track.accent,
                      }}
                    >
                      <GraduationCap className="h-3.5 w-3.5" />
                      Track 0{track.number}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                        track.tier === "FREE"
                          ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#059669]"
                          : "border-[#FDE68A] bg-[#FFFBEB] text-[#D97706]"
                      }`}
                    >
                      {track.tier === "FREE" ? "Free All Tiers" : "Pro Track · Open Beta"}
                    </span>
                  </div>
                  <h2 className="mt-2 font-display text-[22px] font-bold text-[#111111]">
                    {track.title}
                  </h2>
                  <p className="mt-0.5 text-[13.5px] text-[#52525B]">
                    {track.subtitle}
                  </p>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <span className="font-mono text-[12px] font-bold text-[#111111]">
                    {doneCount} / {track.missions.length} completed ({pct}%)
                  </span>
                  {cert && (
                    <Link
                      href={`/certificates/${cert.id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-1.5 font-mono text-[11.5px] font-bold text-[#059669] hover:bg-[#D1FAE5]"
                    >
                      <Award className="h-3.5 w-3.5" />
                      View Certificate ({cert.id})
                    </Link>
                  )}
                </div>
              </div>

              <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-[#EFECE6]">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${pct}%`, backgroundColor: track.accent }}
                />
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3.5 md:grid-cols-3">
                {track.missions.map((m) => {
                  const done = completedKeySet.has(`${track.slug}:${m.slug}`);
                  return (
                    <Link
                      key={m.slug}
                      href={`/courses/${track.slug}/${m.slug}`}
                      className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                        done
                          ? "border-[#A7F3D0] bg-[#ECFDF5]/60 hover:bg-[#ECFDF5]"
                          : "border-[#E5E5E0] bg-[#FAF9F6] hover:border-[#F97316] hover:bg-white"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-[10.5px] font-bold uppercase text-[#71717A]">
                            {m.game} · Seed #{m.seed}
                          </span>
                          {done ? (
                            <CheckCircle2 className="h-4 w-4 text-[#059669]" />
                          ) : (
                            <Circle className="h-4 w-4 text-[#A1A1AA]" />
                          )}
                        </div>
                        <h3 className="mt-2 font-display text-[16px] font-bold text-[#111111]">
                          {m.title}
                        </h3>
                        <p className="mt-1 text-[12.5px] text-[#52525B]">
                          {m.briefing}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-black/5 pt-2.5 font-mono text-[11.5px]">
                        <span className="font-semibold text-[#D97706]">
                          +{m.xp} XP
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-[#111111]">
                          {done ? "Replay Mission" : "Start Mission"}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </AppShell>
  );
}
