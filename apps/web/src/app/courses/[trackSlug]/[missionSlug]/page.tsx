import React from "react";
import { notFound } from "next/navigation";
import { db, userMissionProgress, eq, and } from "@codearena/db";
import { requireOnboardedPlayer } from "@/lib/session";
import { getMission } from "@/lib/courses";
import { MissionStudioClient } from "@/components/studio/MissionStudioClient";

export const dynamic = "force-dynamic";

export default async function MissionStudioPage({
  params,
}: {
  params: Promise<{ trackSlug: string; missionSlug: string }>;
}) {
  const player = await requireOnboardedPlayer();
  const { trackSlug, missionSlug } = await params;

  const found = getMission(trackSlug, missionSlug);
  if (!found) {
    notFound();
  }

  const { track, mission } = found;

  const [existing] = await db
    .select()
    .from(userMissionProgress)
    .where(
      and(
        eq(userMissionProgress.userId, player.id),
        eq(userMissionProgress.trackSlug, track.slug),
        eq(userMissionProgress.missionSlug, mission.slug),
      ),
    )
    .limit(1);

  const idx = track.missions.findIndex((m) => m.slug === mission.slug);
  const nextMission = track.missions[idx + 1] ?? null;

  return (
    <MissionStudioClient
      track={track}
      mission={mission}
      initialCode={existing?.lastCode ?? mission.starterCode}
      alreadyCompleted={Boolean(existing)}
      nextMissionHref={
        nextMission ? `/courses/${track.slug}/${nextMission.slug}` : null
      }
    />
  );
}
