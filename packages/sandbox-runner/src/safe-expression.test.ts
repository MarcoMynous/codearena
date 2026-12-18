import { describe, it, expect } from "vitest";
import { validateUnlockDoorProgram } from "./safe-expression";

describe("Zero-eval AST safe-expression validator (unlock_door)", () => {
  it("rejects the default starter code (power >= 100)", () => {
    const res = validateUnlockDoorProgram(
      "def unlock_door(power):\n    return power >= 100",
    );
    expect(res.passed).toBe(false);
    expect(res.diagnostic).toContain("power = 50");
  });

  it("accepts multiple semantically equivalent valid solutions (not string matching)", () => {
    const validPrograms = [
      "def unlock_door(power):\n    return power >= 50",
      "def unlock_door(power):\n    return 50 <= power",
      "def unlock_door(power):\n    return not (power < 50)",
      "def unlock_door(power):\n    return (power - 50) >= 0",
    ];
    for (const src of validPrograms) {
      const res = validateUnlockDoorProgram(src);
      expect(res.passed).toBe(true);
      expect(res.testResults.length).toBe(10);
    }
  });

  it("catches off-by-one boundary bugs (power > 49 fails on 49.9, power > 50 fails on 50)", () => {
    const offByDecimal = validateUnlockDoorProgram(
      "def unlock_door(power):\n    return power > 49",
    );
    expect(offByDecimal.passed).toBe(false);
    expect(offByDecimal.diagnostic).toContain("49.9");

    const strictGreater = validateUnlockDoorProgram(
      "def unlock_door(power):\n    return power > 50",
    );
    expect(strictGreater.passed).toBe(false);
    expect(strictGreater.diagnostic).toContain("power = 50");
  });

  it("blocks arbitrary code injection, imports, globals & function calls", () => {
    const attacks = [
      "def unlock_door(power):\n    return __import__('os').system('id')",
      "def unlock_door(power):\n    return eval('True')",
      "def unlock_door(power):\n    return process.exit(1)",
      "def unlock_door(power):\n    import os\n    return True",
      "def unlock_door(power):\n    return 50", // non-boolean return
    ];
    for (const src of attacks) {
      const res = validateUnlockDoorProgram(src);
      expect(res.passed).toBe(false);
    }
  });
});
