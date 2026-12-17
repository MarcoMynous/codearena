import React from "react";
import { notFound } from "next/navigation";
import { db, matches, user, eq } from "@codearena/db";
import type { GridPulseFrame } from "@codearena/game-core";
import { ReplayViewerClient } from "@/components/arena/ReplayViewerClient";

export const dynamic = "force-dynamic";

export default async function ShareableReplayPage({
  params,
  searchParams,
}: {
  params: Promise<{ matchId: string }>;
  searchParams: Promise<{ tick?: string }>;
}) {
  const { matchId } = await params;
  const { tick } = await searchParams;

  const [row] = await db
    .select({
      match: matches,
      ownerHandle: user.handle,
    })
    .from(matches)
    .innerJoin(user, eq(matches.userId, user.id))
    .where(eq(matches.id, matchId))
    .limit(1);

  if (!row) {
    notFound();
  }

  let walls: Array<[number, number]> = [];
  let frames: GridPulseFrame[] = [];
  if (row.match.replayJson) {
    try {
      const parsed = JSON.parse(row.match.replayJson) as {
        walls?: Array<[number, number]>;
        frames?: GridPulseFrame[];
      };
      walls = parsed.walls ?? [];
      frames = parsed.frames ?? [];
    } catch {
      // fallback empty
    }
  }

  const parsedTick = tick ? Math.max(0, Number.parseInt(tick, 10) - 1) : 0;

  return (
    <ReplayViewerClient
      match={{
        id: row.match.id,
        mode: row.match.mode,
        poolId: row.match.poolId,
        seed: row.match.seed,
        botId: row.match.botId,
        botName: row.match.botName,
        opponentLabel: row.match.opponentLabel,
        winner: row.match.winner,
        scoreA: row.match.scoreA,
        scoreB: row.match.scoreB,
        eloBefore: row.match.eloBefore,
        eloAfter: row.match.eloAfter,
        eloDelta: row.match.eloDelta,
        ownerHandle: row.ownerHandle ?? "player",
        createdAt: row.match.createdAt.toISOString(),
      }}
      walls={walls}
      frames={frames}
      initialTick={Number.isFinite(parsedTick) ? parsedTick : 0}
    />
  );
}
