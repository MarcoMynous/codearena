import React from "react";
import { notFound, redirect } from "next/navigation";
import { db, codingDuels, duelSubmissions, eq, and, desc } from "@codearena/db";
import { requireOnboardedPlayer } from "@/lib/session";
import { computePresence, getDuelProblem } from "@/lib/duel-catalog";
import { LiveCodingDuelClient } from "@/components/arena/LiveCodingDuelClient";

export const dynamic = "force-dynamic";

export default async function ArenaMatchPage({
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

  if (duel.status === "COMPLETED") {
    redirect(`/arena/match/${duel.id}/results`);
  }

  const mySubs = await db
    .select({
      id: duelSubmissions.id,
      verdict: duelSubmissions.verdict,
      passedCount: duelSubmissions.passedCount,
      totalCount: duelSubmissions.totalCount,
      runtimeMs: duelSubmissions.runtimeMs,
      submittedAt: duelSubmissions.submittedAt,
    })
    .from(duelSubmissions)
    .where(
      and(
        eq(duelSubmissions.duelId, duel.id),
        eq(duelSubmissions.userId, player.id),
      ),
    )
    .orderBy(desc(duelSubmissions.submittedAt))
    .limit(15);

  const problem = getDuelProblem(duel.problemSlug);
  const now = new Date();
  const oppLastSeen = isHost ? duel.guestLastSeenAt : duel.hostLastSeenAt;

  return (
    <LiveCodingDuelClient
      initialState={{
        serverNow: now.toISOString(),
        duel: {
          id: duel.id,
          roomCode: duel.roomCode,
          mode: duel.mode,
          status: duel.status as "WAITING" | "ACTIVE" | "COMPLETED" | "CANCELLED",
          language: duel.language,
          durationSec: duel.durationSec,
          totalTests: duel.totalTests,
          isSoloChallenge: duel.isSoloChallenge,
          startedAt: duel.startedAt?.toISOString() ?? null,
          expiresAt: duel.expiresAt?.toISOString() ?? null,
          winnerUserId: duel.winnerUserId,
          winReason: duel.winReason,
          hostEloDelta: duel.hostEloDelta,
          guestEloDelta: duel.guestEloDelta,
        },
        problem: {
          slug: problem.slug,
          title: problem.title,
          difficulty: problem.difficulty,
          topic: problem.topic,
          timeLimitMs: problem.timeLimitMs,
          memoryLimitMb: problem.memoryLimitMb,
          statement: problem.statement,
          constraints: problem.constraints,
          examples: problem.examples,
          starterJs: problem.starterJs,
        },
        me: {
          role: isHost ? "host" : "guest",
          userId: player.id,
          handle: isHost ? duel.hostHandle : (duel.guestHandle ?? player.handle),
          rating: isHost ? duel.hostRatingBefore : duel.guestRatingBefore,
          bestPassed: isHost ? duel.hostBestPassed : duel.guestBestPassed,
          status: isHost ? duel.hostStatus : duel.guestStatus,
          presence: "connected",
        },
        opponent: duel.isSoloChallenge
          ? {
              joined: true,
              handle: "CodeArena Benchmark",
              rating: 1200,
              bestPassed: 0,
              status: "Timed Target",
              presence: "connected",
              lastSeenAgoMs: 0,
            }
          : {
              joined: Boolean(isHost ? duel.guestUserId : duel.hostUserId),
              handle: isHost ? duel.guestHandle : duel.hostHandle,
              rating: isHost ? duel.guestRatingBefore : duel.hostRatingBefore,
              bestPassed: isHost ? duel.guestBestPassed : duel.hostBestPassed,
              status: isHost ? duel.guestStatus : duel.hostStatus,
              presence: computePresence(oppLastSeen),
              lastSeenAgoMs: oppLastSeen
                ? Math.max(0, now.getTime() - oppLastSeen.getTime())
                : null,
            },
        mySubmissions: mySubs.map((s) => ({
          ...s,
          submittedAt: s.submittedAt.toISOString(),
        })),
      }}
    />
  );
}
