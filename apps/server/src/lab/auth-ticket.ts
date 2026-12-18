import crypto from "node:crypto";

export interface AuthenticatedTicketPayload {
  userId: string;
  handle: string;
  exp: number;
}

export function getTicketSecret(): string {
  return (
    process.env.BETTER_AUTH_SECRET ||
    "codearena-dev-ticket-secret-change-in-production"
  );
}

export function signGameTicket(
  userId: string,
  handle: string,
  ttlSeconds = 3600,
  secret = getTicketSecret(),
): string {
  const payload: AuthenticatedTicketPayload = {
    userId,
    handle,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  const sig = crypto
    .createHmac("sha256", secret)
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyGameTicket(
  token: string | null | undefined,
  secret = getTicketSecret(),
): AuthenticatedTicketPayload | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    ) as AuthenticatedTicketPayload;
    if (
      !parsed.userId ||
      !parsed.handle ||
      typeof parsed.exp !== "number" ||
      parsed.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
