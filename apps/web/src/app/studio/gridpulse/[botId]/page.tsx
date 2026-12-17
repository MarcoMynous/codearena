import React from "react";
import { notFound } from "next/navigation";
import { db, botProjects, eq, and } from "@codearena/db";
import { requireOnboardedPlayer } from "@/lib/session";
import { BotStudioIde } from "@/components/studio/BotStudioIde";

export const dynamic = "force-dynamic";

export default async function BotIdePage({
  params,
}: {
  params: Promise<{ botId: string }>;
}) {
  const player = await requireOnboardedPlayer();
  const { botId } = await params;

  const rows = await db
    .select()
    .from(botProjects)
    .where(and(eq(botProjects.id, botId), eq(botProjects.userId, player.id)))
    .limit(1);

  const bot = rows[0];
  if (!bot) notFound();

  return (
    <BotStudioIde
      bot={{
        id: bot.id,
        name: bot.name,
        language: bot.language,
        draftCode: bot.draftCode,
        deployedVersionNumber: bot.deployedVersionNumber,
        isValidated: bot.isValidated,
      }}
    />
  );
}
