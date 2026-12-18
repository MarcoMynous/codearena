import React from "react";
import { requireOnboardedPlayer } from "@/lib/session";
import { GamesLabClient } from "@/components/games/GamesLabClient";

export const dynamic = "force-dynamic";

export default async function GamesPage({
  searchParams,
}: {
  searchParams: Promise<{ room?: string }>;
}) {
  const player = await requireOnboardedPlayer();
  const { room } = await searchParams;

  return (
    <GamesLabClient
      user={{
        id: player.id,
        handle: player.handle,
        planTier: player.planTier,
      }}
      initialRoomCode={room}
    />
  );
}
