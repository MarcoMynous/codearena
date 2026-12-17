import React from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@codearena/auth";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";

export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/sign-in");
  }

  const u = session.user as typeof session.user & {
    onboardingCompleted?: boolean;
    handle?: string | null;
  };

  if (u.onboardingCompleted && u.handle) {
    redirect("/dashboard");
  }

  return (
    <OnboardingWizard
      email={u.email}
      initialHandle={u.handle ?? u.email.split("@")[0]?.replace(/[^a-zA-Z0-9_]/g, "") ?? ""}
    />
  );
}
