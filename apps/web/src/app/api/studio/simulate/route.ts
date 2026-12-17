import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { z } from "zod";
import { auth } from "@codearena/auth";
import {
  getBuiltInOpponent,
  runGridPulseMatch,
  type BuiltInOpponentId,
} from "@codearena/game-core";
import { createIsolatedBotRunner } from "@codearena/sandbox-runner";

const simSchema = z.object({
  language: z.enum(["javascript", "typescript", "python"]),
  code: z.string().min(1).max(40_000),
  opponent: z.enum(["wanderer", "greedy", "tactical"]).default("tactical"),
  seed: z.number().int().min(1).max(9_999_999).default(482910),
});

export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = simSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid simulation input" },
      { status: 400 },
    );
  }

  const opp = getBuiltInOpponent(parsed.data.opponent as BuiltInOpponentId);
  const userRunner = createIsolatedBotRunner(
    parsed.data.language,
    parsed.data.code,
    100,
  );

  const result = await runGridPulseMatch({
    seed: parsed.data.seed,
    botA: (state) => userRunner(state),
    botB: opp.controller,
    maxTicks: 150,
  });

  return NextResponse.json({
    opponentName: opp.name,
    ...result,
  });
}
