import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@codearena/auth";

export interface AuthenticatedPlayer {
  id: string;
  email: string;
  handle: string;
  primaryLanguage: string;
  planTier: string;
}

export async function requireOnboardedPlayer(): Promise<AuthenticatedPlayer> {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/sign-in");
  }

  const u = session.user as typeof session.user & {
    handle?: string | null;
    primaryLanguage?: string | null;
    planTier?: string | null;
    onboardingCompleted?: boolean;
  };

  if (!u.onboardingCompleted || !u.handle) {
    redirect("/onboarding");
  }

  return {
    id: u.id,
    email: u.email,
    handle: u.handle,
    primaryLanguage: u.primaryLanguage ?? "python",
    planTier: u.planTier ?? "FREE",
  };
}
