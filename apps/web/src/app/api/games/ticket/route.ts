import crypto from "node:crypto";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { auth } from "@codearena/auth";

export async function POST() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const u = session.user as typeof session.user & { handle?: string | null };
  const handle = u.handle ?? u.email.split("@")[0] ?? "player";
  const secret =
    process.env.BETTER_AUTH_SECRET ||
    "codearena-dev-ticket-secret-change-in-production";

  const payload = {
    userId: u.id,
    handle,
    exp: Math.floor(Date.now() / 1000) + 3600,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  const sig = crypto
    .createHmac("sha256", secret)
    .update(encoded)
    .digest("base64url");

  const wsUrl =
    process.env.NEXT_PUBLIC_REALTIME_URL || "ws://localhost:4001/ws/lab";

  return NextResponse.json({
    ticket: `${encoded}.${sig}`,
    userId: u.id,
    handle,
    wsUrl,
  });
}
