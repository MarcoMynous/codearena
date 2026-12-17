import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { z } from "zod";
import { auth } from "@codearena/auth";
import { db, user, botProjects, playerRatings, eq, and } from "@codearena/db";
import crypto from "crypto";

const onboardingSchema = z.object({
  handle: z
    .string()
    .trim()
    .min(3, "Handle must be at least 3 characters")
    .max(20, "Handle must be 20 characters or fewer")
    .regex(/^[a-zA-Z0-9_]+$/, "Only letters, numbers, and underscores are allowed"),
  avatarAccent: z
    .enum(["orange", "cobalt", "emerald", "ink", "amber"])
    .default("orange"),
  primaryLanguage: z.enum(["python", "javascript", "typescript"]),
  skillTier: z.enum(["beginner", "intermediate", "advanced"]),
  primaryGoal: z.enum(["compete", "learn", "organization"]),
  firstBotName: z.string().trim().max(32).optional(),
});

const STARTER_CODE: Record<string, string> = {
  python: `def decide(state):\n    me = state["self"]\n    if me["energy"] >= 3:\n        return "PULSE"\n    return "MOVE_E"\n`,
  javascript: `export function decide(state) {\n  if (state.self.energy >= 3) return "PULSE";\n  return "MOVE_E";\n}\n`,
  typescript: `export function decide(state: { self: { energy: number } }): string {\n  if (state.self.energy >= 3) return "PULSE";\n  return "MOVE_E";\n}\n`,
};

export async function POST(req: Request) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = onboardingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 },
    );
  }

  const normalizedHandle = parsed.data.handle.toLowerCase();

  // Check handle uniqueness against other users
  const existing = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.handle, normalizedHandle))
    .limit(1);

  if (existing.length > 0 && existing[0]?.id !== session.user.id) {
    return NextResponse.json(
      { error: `Handle @${normalizedHandle} is already taken.` },
      { status: 409 },
    );
  }

  await db
    .update(user)
    .set({
      handle: normalizedHandle,
      name: parsed.data.handle,
      avatarAccent: parsed.data.avatarAccent,
      primaryLanguage: parsed.data.primaryLanguage,
      skillTier: parsed.data.skillTier,
      primaryGoal: parsed.data.primaryGoal,
      onboardingCompleted: true,
      updatedAt: new Date(),
    })
    .where(eq(user.id, session.user.id));

  // Create initial starter bot if the user doesn't have one yet
  const existingBots = await db
    .select({ id: botProjects.id })
    .from(botProjects)
    .where(eq(botProjects.userId, session.user.id))
    .limit(1);

  if (existingBots.length === 0) {
    const botName = parsed.data.firstBotName || "AlphaPulse";
    await db.insert(botProjects).values({
      id: `bot_${crypto.randomUUID().slice(0, 12)}`,
      userId: session.user.id,
      gameSlug: "gridpulse",
      name: botName,
      language: parsed.data.primaryLanguage,
      draftCode: STARTER_CODE[parsed.data.primaryLanguage] ?? STARTER_CODE.python!,
    });
  }

  // Initialize independent rating pools if missing
  const pools = [
    "coding_duel:standard",
    "bot:gridpulse:live",
    "bot:gridpulse:automated",
  ];

  for (const poolId of pools) {
    const hasPool = await db
      .select({ id: playerRatings.id })
      .from(playerRatings)
      .where(
        and(
          eq(playerRatings.userId, session.user.id),
          eq(playerRatings.poolId, poolId),
        ),
      )
      .limit(1);

    if (hasPool.length === 0) {
      await db.insert(playerRatings).values({
        id: `rat_${crypto.randomUUID().slice(0, 12)}`,
        userId: session.user.id,
        poolId,
        rating: 1200,
        peakRating: 1200,
      });
    }
  }

  return NextResponse.json({ ok: true, handle: normalizedHandle });
}
