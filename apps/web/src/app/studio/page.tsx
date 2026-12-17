import React from "react";
import { db, botProjects, eq } from "@codearena/db";
import { requireOnboardedPlayer } from "@/lib/session";
import { StudioHomeClient } from "@/components/studio/StudioHomeClient";

export const dynamic = "force-dynamic";

export default async function StudioPage() {
  const player = await requireOnboardedPlayer();
  const bots = await db
    .select({
      id: botProjects.id,
      name: botProjects.name,
      language: botProjects.language,
      gameSlug: botProjects.gameSlug,
      deployedVersionNumber: botProjects.deployedVersionNumber,
    })
    .from(botProjects)
    .where(eq(botProjects.userId, player.id));

  return <StudioHomeClient user={player} bots={bots} />;
}
