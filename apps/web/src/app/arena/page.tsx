import React from "react";
import { db, botProjects, eq } from "@codearena/db";
import { requireOnboardedPlayer } from "@/lib/session";
import { ArenaHomeClient } from "@/components/arena/ArenaHomeClient";

export const dynamic = "force-dynamic";

export default async function ArenaPage() {
  const player = await requireOnboardedPlayer();
  const bots = await db
    .select({ id: botProjects.id })
    .from(botProjects)
    .where(eq(botProjects.userId, player.id));

  return <ArenaHomeClient user={player} botCount={bots.length} />;
}
