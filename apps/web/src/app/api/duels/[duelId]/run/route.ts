import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@codearena/auth";
import { db, codingDuels, eq } from "@codearena/db";
import { judgeCodingDuelSubmission } from "@codearena/sandbox-runner";
import { getDuelProblem } from "@/lib/duel-catalog";

export async function POST(
  req: Request,
  context: { params: Promise<{ duelId: string }> },
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { duelId } = await context.params;
  const [duel] = await db
    .select()
    .from(codingDuels)
    .where(eq(codingDuels.id, duelId))
    .limit(1);

  if (!duel) {
    return NextResponse.json({ error: "Match not found" }, { status: 404 });
  }

  const userId = session.user.id;
  if (duel.hostUserId !== userId && duel.guestUserId !== userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await req.json().catch(() => ({}))) as { code?: string };
  const code = typeof body.code === "string" ? body.code : "";

  const problem = getDuelProblem(duel.problemSlug);
  const sampleTests = problem.testCases.filter((tc) => !tc.isHidden);
  const result = judgeCodingDuelSubmission(code, sampleTests, 250);

  return NextResponse.json(result);
}
