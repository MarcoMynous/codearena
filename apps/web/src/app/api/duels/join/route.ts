import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@codearena/auth";
import { db, codingDuels, playerRatings, eq, and } from "@codearena/db";
import { RATING_CONFIG } from "@codearena/game-core";

export async function POST(req: Request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const u = session.user as typeof session.user & { handle?: string | null };
  const handle = u.handle ?? u.email.split("@")[0] ?? "player";

  let body: { roomCode?: string };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const rawCode = (body.roomCode ?? "").trim().toUpperCase();
  if (!rawCode) {
    return NextResponse.json({ error: "Room code is required." }, { status: 400 });
  }

  const normalized = rawCode.startsWith("ARENA-") ? rawCode : `ARENA-${rawCode}`;

  const [duel] = await db
    .select()
    .from(codingDuels)
    .where(eq(codingDuels.roomCode, normalized))
    .limit(1);

  if (!duel) {
    return NextResponse.json(
      { error: `Room ${normalized} was not found.` },
      { status: 404 },
    );
  }

  if (duel.hostUserId === u.id || duel.guestUserId === u.id) {
    return NextResponse.json({ duelId: duel.id, roomCode: duel.roomCode });
  }

  if (duel.status !== "WAITING" || duel.guestUserId) {
    return NextResponse.json(
      { error: "This room is already full or has already started." },
      { status: 409 },
    );
  }

  const [ratingRow] = await db
    .select({ rating: playerRatings.rating })
    .from(playerRatings)
    .where(
      and(
        eq(playerRatings.userId, u.id),
        eq(playerRatings.poolId, "coding_duel:standard"),
      ),
    )
    .limit(1);

  await db
    .update(codingDuels)
    .set({
      guestUserId: u.id,
      guestHandle: handle,
      guestRatingBefore: ratingRow?.rating ?? RATING_CONFIG.initialRating,
      guestReady: true,
      guestLastSeenAt: new Date(),
      guestStatus: "Ready",
    })
    .where(eq(codingDuels.id, duel.id));

  return NextResponse.json({ duelId: duel.id, roomCode: duel.roomCode });
}
