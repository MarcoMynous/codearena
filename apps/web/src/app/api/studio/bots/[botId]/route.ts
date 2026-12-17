import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { z } from "zod";
import { auth } from "@codearena/auth";
import { db, botProjects, eq, and } from "@codearena/db";
import { runGridPulseMatch, wandererBot } from "@codearena/game-core";
import { createIsolatedBotRunner } from "@codearena/sandbox-runner";

const updateSchema = z.object({
  draftCode: z.string().min(1).max(40_000),
  language: z.enum(["javascript", "typescript", "python"]).optional(),
});

const actionSchema = z.object({
  action: z.enum(["validate", "deploy"]),
  draftCode: z.string().min(1).max(40_000).optional(),
  language: z.enum(["javascript", "typescript", "python"]).optional(),
});

export async function PUT(
  req: Request,
  context: { params: Promise<{ botId: string }> },
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { botId } = await context.params;
  const body = await req.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid draft payload" }, { status: 400 });
  }

  await db
    .update(botProjects)
    .set({
      draftCode: parsed.data.draftCode,
      ...(parsed.data.language ? { language: parsed.data.language } : {}),
      isValidated: false,
      updatedAt: new Date(),
    })
    .where(and(eq(botProjects.id, botId), eq(botProjects.userId, session.user.id)));

  return NextResponse.json({ ok: true });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ botId: string }> },
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { botId } = await context.params;
  const body = await req.json().catch(() => null);
  const parsed = actionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  const rows = await db
    .select()
    .from(botProjects)
    .where(and(eq(botProjects.id, botId), eq(botProjects.userId, session.user.id)))
    .limit(1);

  const bot = rows[0];
  if (!bot) {
    return NextResponse.json({ error: "Bot not found" }, { status: 404 });
  }

  const source = parsed.data.draftCode ?? bot.draftCode;
  const language = parsed.data.language ?? bot.language;

  if (parsed.data.action === "validate") {
    const runner = createIsolatedBotRunner(language, source, 100);
    const smoke = await runGridPulseMatch({
      seed: 1024,
      botA: (state) => runner(state),
      botB: wandererBot,
      maxTicks: 40,
    });

    const firstErr = smoke.frames
      .flatMap((f) => f.events)
      .find((e) => e.bot === "A" && !e.valid && e.note)?.note;

    const passed = !firstErr && smoke.maxLatencyMsA <= 100;

    await db
      .update(botProjects)
      .set({
        draftCode: source,
        language,
        isValidated: passed,
        updatedAt: new Date(),
      })
      .where(eq(botProjects.id, bot.id));

    return NextResponse.json({
      passed,
      avgLatencyMs: smoke.avgLatencyMsA,
      maxLatencyMs: smoke.maxLatencyMsA,
      invalidActions: smoke.invalidActionsA,
      error: firstErr ?? null,
    });
  }

  // Deploy action
  if (!bot.isValidated) {
    return NextResponse.json(
      { error: "Validate your draft before deploying to ranked Arena." },
      { status: 400 },
    );
  }

  const nextVersion = (bot.deployedVersionNumber ?? 0) + 1;
  await db
    .update(botProjects)
    .set({
      deployedVersionNumber: nextVersion,
      updatedAt: new Date(),
    })
    .where(eq(botProjects.id, bot.id));

  return NextResponse.json({
    ok: true,
    deployedVersionNumber: nextVersion,
  });
}
