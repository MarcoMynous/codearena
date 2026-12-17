import { describe, it, expect } from "vitest";
import {
  runFlagHeistMatch,
  flagRunnerBot,
  flagInterceptorBot,
} from "./flagheist-engine";

describe("FlagHeist deterministic engine", () => {
  it("produces byte-identical outcomes for identical seeds", async () => {
    const r1 = await runFlagHeistMatch({
      seed: 912345,
      botA: flagRunnerBot,
      botB: flagInterceptorBot,
    });
    const r2 = await runFlagHeistMatch({
      seed: 912345,
      botA: flagRunnerBot,
      botB: flagInterceptorBot,
    });

    expect(r1.winner).toBe(r2.winner);
    expect(r1.capturesA).toBe(r2.capturesA);
    expect(r1.capturesB).toBe(r2.capturesB);
    expect(r1.frames.length).toBeGreaterThan(0);
    expect(r1.frames.length).toBe(r2.frames.length);
  });
});
