import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { z } from "zod";
import crypto from "node:crypto";
import { auth } from "@codearena/auth";
import { db, botProjects, eq } from "@codearena/db";
import { PLAN_LIMITS, type MembershipTier } from "@codearena/entitlements";

const createBotSchema = z.object({
  name: z.string().trim().min(2).max(32),
  language: z.enum(["javascript", "typescript", "python"]).default("javascript"),
});

const STARTERS: Record<string, string> = {
  javascript: `// GridPulse 15x15 Bot — return MOVE_N/S/E/W, DASH_N/S/E/W, PULSE, or WAIT
function decide(state) {
  const { self, orbs, walls, gridSize } = state;
  if (self.energy >= 3) return "PULSE";

  const blocked = new Set(walls.map(([x, y]) => x + "," + y));
  const dirs = [
    ["MOVE_E", 1, 0],
    ["MOVE_S", 0, 1],
    ["MOVE_W", -1, 0],
    ["MOVE_N", 0, -1],
  ].filter(([, dx, dy]) => {
    const nx = self.x + dx;
    const ny = self.y + dy;
    return nx >= 0 && ny >= 0 && nx < gridSize && ny < gridSize && !blocked.has(nx + "," + ny);
  });

  if (orbs.length > 0 && dirs.length > 0) {
    const target = orbs.slice().sort(
      (a, b) =>
        Math.abs(a[0] - self.x) + Math.abs(a[1] - self.y) -
        (Math.abs(b[0] - self.x) + Math.abs(b[1] - self.y))
    )[0];
    dirs.sort(
      (a, b) =>
        Math.abs(self.x + a[1] - target[0]) + Math.abs(self.y + a[2] - target[1]) -
        (Math.abs(self.x + b[1] - target[0]) + Math.abs(self.y + b[2] - target[1]))
    );
    return dirs[0][0];
  }
  return dirs.length > 0 ? dirs[state.tick % dirs.length][0] : "WAIT";
}
`,
  typescript: `function decide(state: any): string {
  const { self, orbs } = state;
  if (self.energy >= 3) return "PULSE";
  if (orbs.length > 0) {
    const [tx, ty] = orbs[0];
    if (tx > self.x) return "MOVE_E";
    if (tx < self.x) return "MOVE_W";
    if (ty > self.y) return "MOVE_S";
    if (ty < self.y) return "MOVE_N";
  }
  return "WAIT";
}
`,
  python: `def decide(state):
    me = state["self"]
    if me["energy"] >= 3:
        return "PULSE"
    return "MOVE_E"
`,
};

export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = createBotSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid bot payload" },
      { status: 400 },
    );
  }

  const u = session.user as typeof session.user & { planTier?: string };
  const tier = (u.planTier === "PRO" || u.planTier === "CREATOR" ? u.planTier : "FREE") as MembershipTier;
  const maxBots = PLAN_LIMITS[tier].savedBots;

  const existing = await db
    .select({ id: botProjects.id })
    .from(botProjects)
    .where(eq(botProjects.userId, session.user.id));

  if (existing.length >= maxBots) {
    return NextResponse.json(
      { error: `You reached your ${tier} limit of ${maxBots} saved bots.` },
      { status: 403 },
    );
  }

  const id = `bot_${crypto.randomUUID().slice(0, 12)}`;
  await db.insert(botProjects).values({
    id,
    userId: session.user.id,
    gameSlug: "gridpulse",
    name: parsed.data.name,
    language: parsed.data.language,
    draftCode: STARTERS[parsed.data.language] ?? STARTERS.javascript!,
  });

  return NextResponse.json({ id, gameSlug: "gridpulse" });
}
