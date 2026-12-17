export const RATING_CONFIG = {
  version: "v1",
  initialRating: 1200,
  defaultKFactor: 32,
  placementMatches: 5,
  scale: 400,
} as const;

export type RankTierName =
  | "Unranked"
  | "Bronze"
  | "Silver"
  | "Gold"
  | "Platinum"
  | "Diamond"
  | "Master"
  | "Grandmaster"
  | "Legend";

export function expectedScore(ratingA: number, ratingB: number): number {
  return 1 / (1 + Math.pow(10, (ratingB - ratingA) / RATING_CONFIG.scale));
}

export function calculateEloDelta(
  ratingA: number,
  ratingB: number,
  actualScoreA: 0 | 0.5 | 1,
  kFactor: number = RATING_CONFIG.defaultKFactor,
): number {
  return Math.round(kFactor * (actualScoreA - expectedScore(ratingA, ratingB)));
}

export function getRankTier(rating: number, completedPlacements: number): RankTierName {
  if (completedPlacements < RATING_CONFIG.placementMatches) return "Unranked";
  if (rating < 1000) return "Bronze";
  if (rating < 1300) return "Silver";
  if (rating < 1600) return "Gold";
  if (rating < 1900) return "Platinum";
  if (rating < 2200) return "Diamond";
  if (rating < 2700) return "Master";
  if (rating < 2800) return "Grandmaster";
  return "Legend";
}
