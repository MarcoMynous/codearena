import { NextResponse } from "next/server";
import { db, user, eq } from "@codearena/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const raw = (searchParams.get("handle") || "").trim().toLowerCase();

  if (!/^[a-z0-9_]{3,20}$/.test(raw)) {
    return NextResponse.json({
      available: false,
      reason: "Use 3–20 letters, numbers, or underscores.",
    });
  }

  const existing = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.handle, raw))
    .limit(1);

  return NextResponse.json({
    available: existing.length === 0,
    handle: raw,
  });
}
