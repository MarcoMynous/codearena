import crypto from "crypto";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@codearena/auth";
import { db, botProjects, automatedLadderEntries, eq, and } from "@codearena/db";

/**
 * POST /api/ladder/automated
 * Registers or replaces the player's single persistent GridPulse Automated Ladder entry.
 * Preserves persistent automated ELO while locking an immutable code snapshot.
 */
export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as { botId?: string };
  const botId = typeof body.botId === "string" ? body.botId.trim() : "";
  if (!botId) {
    return NextResponse.json({ error: "botId is required." }, { status: 400 });
  }

  const [bot] = await db
    .select()
    .from(botProjects)
    .where(and(eq(botProjects.id, botId), eq(botProjects.userId, session.user.id)))
    .limit(1);

  if (!bot) {
    return NextResponse.json({ error: "Bot project not found." }, { status: 404 });
  }

  const [existing] = await db
    .select()
    .from(automatedLadderEntries)
    .where(
      and(
        eq(automatedLadderEntries.userId, session.user.id),
        eq(automatedLadderEntries.gameSlug, "gridpulse"),
      ),
    )
    .limit(1);

  const nextVersion = existing
    ? existing.versionNumber + 1
    : (bot.deployedVersionNumber ?? 1);

  const now = new Date();
  if (existing) {
    await db
      .update(automatedLadderEntries)
      .set({
        botId: bot.id,
        botName: bot.name,
        language: bot.language,
        versionNumber: nextVersion,
        lockedCode: bot.draftCode,
        status: "ACTIVE",
        updatedAt: now,
      })
      .where(eq(automatedLadderEntries.id, existing.id));

    return NextResponse.json({
      id: existing.id,
      botName: bot.name,
      versionNumber: nextVersion,
      status: "ACTIVE",
      replaced: true,
    });
  }

  const entryId = crypto.randomUUID();
  await db.insert(automatedLadderEntries).values({
    id: entryId,
    userId: session.user.id,
    gameSlug: "gridpulse",
    botId: bot.id,
    botName: bot.name,
    language: bot.language,
    versionNumber: nextVersion,
    lockedCode: bot.draftCode,
    status: "ACTIVE",
  });

  return NextResponse.json({
    id: entryId,
    botName: bot.name,
    versionNumber: nextVersion,
    status: "ACTIVE",
    replaced: false,
  });
}

/**
 * PATCH /api/ladder/automated
 * Toggles ACTIVE / PAUSED status on the player's automated slot.
 */
export async function PATCH(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as { status?: string };
  const nextStatus = body.status === "PAUSED" ? "PAUSED" : "ACTIVE";

  const [existing] = await db
    .select()
    .from(automatedLadderEntries)
    .where(
      and(
        eq(automatedLadderEntries.userId, session.user.id),
        eq(automatedLadderEntries.gameSlug, "gridpulse"),
      ),
    )
    .limit(1);

  if (!existing) {
    return NextResponse.json(
      { error: "No automated ladder entry registered yet." },
      { status: 404 },
    );
  }

  await db
    .update(automatedLadderEntries)
    .set({ status: nextStatus, updatedAt: new Date() })
    .where(eq(automatedLadderEntries.id, existing.id));

  return NextResponse.json({ id: existing.id, status: nextStatus });
}
