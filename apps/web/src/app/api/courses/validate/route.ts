import crypto from "crypto";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@codearena/auth";
import {
  db,
  userMissionProgress,
  userCertificates,
  eq,
  and,
} from "@codearena/db";
import {
  runGridPulseMatch,
  getBuiltInOpponent,
  runFlagHeistMatch,
  getFlagHeistOpponent,
  type BuiltInOpponentId,
  type FlagHeistOpponentId,
} from "@codearena/game-core";
import { createIsolatedBotRunner } from "@codearena/sandbox-runner";
import { getMission } from "@/lib/courses";

interface ObjectiveCheck {
  label: string;
  passed: boolean;
  detail: string;
}

export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const u = session.user as typeof session.user & { handle?: string | null };
  const handle = u.handle ?? u.email.split("@")[0] ?? "player";

  const body = (await req.json().catch(() => ({}))) as {
    trackSlug?: string;
    missionSlug?: string;
    code?: string;
  };

  const found = getMission(body.trackSlug ?? "", body.missionSlug ?? "");
  if (!found) {
    return NextResponse.json({ error: "Mission not found." }, { status: 404 });
  }

  const { track, mission } = found;
  const code =
    typeof body.code === "string" && body.code.trim().length > 0
      ? body.code
      : mission.starterCode;

  const runner = createIsolatedBotRunner("javascript", code, 100);
  const objectives: ObjectiveCheck[] = [];

  let finalScore = 0;
  let won = false;
  let replayPayload: Record<string, unknown> = {};

  if (mission.game === "gridpulse") {
    const opp = getBuiltInOpponent(mission.opponent as BuiltInOpponentId);
    const result = await runGridPulseMatch({
      seed: mission.seed,
      botA: (state) => runner(state),
      botB: opp.controller,
      maxTicks: 150,
    });

    finalScore = result.scoreA;
    won = result.winner === "A";

    const pulseCount = result.frames.filter((f) =>
      f.events.some((e) => e.bot === "A" && e.action === "PULSE" && e.valid),
    ).length;

    objectives.push({
      label: `Reach at least ${mission.targetScore} territory tiles`,
      passed: result.scoreA >= mission.targetScore,
      detail: `Scored ${result.scoreA} tiles (opponent: ${result.scoreB})`,
    });

    if (mission.requirePulseCount) {
      objectives.push({
        label: `Trigger valid PULSE at least ${mission.requirePulseCount} times`,
        passed: pulseCount >= mission.requirePulseCount,
        detail: `Triggered ${pulseCount} valid PULSE bursts`,
      });
    }

    if (mission.requireWin) {
      objectives.push({
        label: `Defeat ${opp.name} on Seed #${mission.seed}`,
        passed: won,
        detail: won
          ? `Won ${result.scoreA} – ${result.scoreB}`
          : `Finished ${result.scoreA} – ${result.scoreB} (${result.winner === "DRAW" ? "Draw" : "Defeat"})`,
      });
    }

    replayPayload = {
      game: "gridpulse",
      opponentName: opp.name,
      scoreA: result.scoreA,
      scoreB: result.scoreB,
      winner: result.winner,
      walls: result.walls,
      frames: result.frames,
    };
  } else {
    const opp = getFlagHeistOpponent(mission.opponent as FlagHeistOpponentId);
    const result = await runFlagHeistMatch({
      seed: mission.seed,
      botA: (state) => runner(state),
      botB: opp.controller,
      maxTicks: 150,
    });

    finalScore = result.capturesA;
    won = result.winner === "A";

    objectives.push({
      label: `Score at least ${mission.targetScore} flag capture${mission.targetScore === 1 ? "" : "s"}`,
      passed: result.capturesA >= mission.targetScore,
      detail: `Captured ${result.capturesA} flag(s) (opponent: ${result.capturesB})`,
    });

    if (mission.requireWin) {
      objectives.push({
        label: `Defeat ${opp.name}`,
        passed: won,
        detail: `Final score ${result.capturesA} – ${result.capturesB}`,
      });
    }

    replayPayload = {
      game: "flagheist",
      opponentName: opp.name,
      scoreA: result.capturesA,
      scoreB: result.capturesB,
      winner: result.winner,
      walls: result.walls,
      frames: result.frames,
    };
  }

  const allPassed = objectives.every((o) => o.passed);
  let certificateId: string | null = null;

  if (allPassed) {
    const [existing] = await db
      .select()
      .from(userMissionProgress)
      .where(
        and(
          eq(userMissionProgress.userId, u.id),
          eq(userMissionProgress.trackSlug, track.slug),
          eq(userMissionProgress.missionSlug, mission.slug),
        ),
      )
      .limit(1);

    if (existing) {
      await db
        .update(userMissionProgress)
        .set({
          bestScore: Math.max(existing.bestScore, finalScore),
          lastCode: code,
          completedAt: new Date(),
        })
        .where(eq(userMissionProgress.id, existing.id));
    } else {
      await db.insert(userMissionProgress).values({
        id: crypto.randomUUID(),
        userId: u.id,
        trackSlug: track.slug,
        missionSlug: mission.slug,
        status: "COMPLETED",
        bestScore: finalScore,
        xpEarned: mission.xp,
        lastCode: code,
      });
    }

    // Check if all missions in this track are now complete -> issue certificate!
    const completedInTrack = await db
      .select({ missionSlug: userMissionProgress.missionSlug })
      .from(userMissionProgress)
      .where(
        and(
          eq(userMissionProgress.userId, u.id),
          eq(userMissionProgress.trackSlug, track.slug),
        ),
      );

    const completedSet = new Set(completedInTrack.map((r) => r.missionSlug));
    const trackComplete = track.missions.every((m) => completedSet.has(m.slug));

    if (trackComplete) {
      const [existingCert] = await db
        .select({ id: userCertificates.id })
        .from(userCertificates)
        .where(
          and(
            eq(userCertificates.userId, u.id),
            eq(userCertificates.trackSlug, track.slug),
          ),
        )
        .limit(1);

      if (existingCert) {
        certificateId = existingCert.id;
      } else {
        const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
        certificateId = `CA-T${track.number}-${suffix}`;
        await db.insert(userCertificates).values({
          id: certificateId,
          userId: u.id,
          handle,
          trackSlug: track.slug,
          trackTitle: track.title,
        });
      }
    }
  }

  return NextResponse.json({
    passed: allPassed,
    xpAwarded: allPassed ? mission.xp : 0,
    objectives,
    certificateId,
    replay: replayPayload,
  });
}
