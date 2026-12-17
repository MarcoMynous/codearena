export type MembershipTier = "FREE" | "PRO" | "CREATOR";

export type EntitlementKey =
  | "competition.ranked"
  | "competition.private_rooms.create"
  | "studio.bot.create"
  | "studio.bot.version_history"
  | "studio.practice.batch_simulation"
  | "intelligence.coach"
  | "intelligence.advanced_review"
  | "ladder.advanced_analytics"
  | "creator.workspace"
  | "creator.game.publish";

export interface PlanLimits {
  savedBots: number;
  monthlyPracticeRuns: number;
  monthlyAiReviews: number;
  activeAutomatedLadderSlotsPerGame: number;
}

/** Never pay-to-win: activeAutomatedLadderSlotsPerGame is strictly 1 across all tiers. */
export const PLAN_LIMITS: Record<MembershipTier, PlanLimits> = {
  FREE: {
    savedBots: 3,
    monthlyPracticeRuns: 100,
    monthlyAiReviews: 3,
    activeAutomatedLadderSlotsPerGame: 1,
  },
  PRO: {
    savedBots: 30,
    monthlyPracticeRuns: 1000,
    monthlyAiReviews: 30,
    activeAutomatedLadderSlotsPerGame: 1,
  },
  CREATOR: {
    savedBots: 100,
    monthlyPracticeRuns: 3000,
    monthlyAiReviews: 100,
    activeAutomatedLadderSlotsPerGame: 1,
  },
};

const TIER_ENTITLEMENTS: Record<MembershipTier, ReadonlySet<EntitlementKey>> = {
  FREE: new Set(["competition.ranked", "studio.bot.create", "intelligence.coach"]),
  PRO: new Set([
    "competition.ranked",
    "competition.private_rooms.create",
    "studio.bot.create",
    "studio.bot.version_history",
    "studio.practice.batch_simulation",
    "intelligence.coach",
    "intelligence.advanced_review",
    "ladder.advanced_analytics",
  ]),
  CREATOR: new Set([
    "competition.ranked",
    "competition.private_rooms.create",
    "studio.bot.create",
    "studio.bot.version_history",
    "studio.practice.batch_simulation",
    "intelligence.coach",
    "intelligence.advanced_review",
    "ladder.advanced_analytics",
    "creator.workspace",
    "creator.game.publish",
  ]),
};

export function hasEntitlement(tier: MembershipTier, key: EntitlementKey): boolean {
  return TIER_ENTITLEMENTS[tier].has(key);
}
