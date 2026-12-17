import React from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@codearena/auth";
import { db, botProjects, eq } from "@codearena/db";
import { DashboardClient } from "@/components/dashboard/DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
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

  const bots = await db
    .select({
      id: botProjects.id,
      name: botProjects.name,
      language: botProjects.language,
      gameSlug: botProjects.gameSlug,
    })
    .from(botProjects)
    .where(eq(botProjects.userId, u.id))
    .limit(1);

  return (
    <DashboardClient
      user={{
        handle: u.handle,
        email: u.email,
        primaryLanguage: u.primaryLanguage ?? "python",
        planTier: u.planTier ?? "FREE",
      }}
      starterBot={bots[0] ?? null}
    />
  );
}
