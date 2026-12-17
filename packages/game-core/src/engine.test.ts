import { describe, it, expect } from "vitest";
import {
  calculateEloDelta,
  getRankTier,
  runGridPulseMatch,
  greedyCollectorBot,
  tacticalHunterBot,
} from "./index";

describe("ELO mathematics & rank thresholds", () => {
  it("computes the documented worked example (1200 vs 1400, K=32)", () => {
    expect(calculateEloDelta(1200, 1400, 1, 32)).toBe(24);
    expect(calculateEloDelta(1200, 1400, 0, 32)).toBe(-8);
    expect(calculateEloDelta(1200, 1400, 0.5, 32)).toBe(8);
  });

  it("enforces 5-match placement requirement before establishing tier", () => {
    expect(getRankTier(1500, 4)).toBe("Unranked");
    expect(getRankTier(1240, 5)).toBe("Silver");
    expect(getRankTier(1380, 5)).toBe("Gold");
    expect(getRankTier(2840, 20)).toBe("Legend");
  });
});

describe("GridPulse deterministic engine", () => {
  it("produces byte-identical outcomes for identical seeds", async () => {
    const run1 = await runGridPulseMatch({
      seed: 482910,
      botA: greedyCollectorBot,
      botB: tacticalHunterBot,
      maxTicks: 60,
    });
    const run2 = await runGridPulseMatch({
      seed: 482910,
      botA: greedyCollectorBot,
      botB: tacticalHunterBot,
      maxTicks: 60,
    });

    expect(run1.winner).toBe(run2.winner);
    expect(run1.scoreA).toBe(run2.scoreA);
    expect(run1.scoreB).toBe(run2.scoreB);
    expect(run1.frames.length).toBe(60);
  });
});
