import React from "react";
import { notFound } from "next/navigation";
import { requireOnboardedPlayer } from "@/lib/session";
import { getProblemBySlug } from "@/lib/problems";
import { PracticeWorkspaceClient } from "@/components/studio/PracticeWorkspaceClient";

export const dynamic = "force-dynamic";

export default async function StudioProblemDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await requireOnboardedPlayer();
  const { slug } = await params;
  const problem = getProblemBySlug(slug);
  if (!problem) {
    notFound();
  }
  return <PracticeWorkspaceClient problem={problem} />;
}
