import vm from "node:vm";

export interface DuelTestCase {
  name: string;
  group: "Sample" | "Boundary" | "Edge" | "Performance";
  isHidden: boolean;
  args: unknown[];
  expected: unknown;
}

export type DuelVerdict =
  | "Accepted"
  | "Wrong Answer"
  | "Compilation Error"
  | "Runtime Error"
  | "Time Limit Exceeded";

export interface DuelTestCaseOutcome {
  name: string;
  group: DuelTestCase["group"];
  isHidden: boolean;
  passed: boolean;
  runtimeMs: number;
  /** Only populated for visible sample tests */
  got?: string;
  expected?: string;
  error?: string;
}

export interface DuelJudgeResult {
  verdict: DuelVerdict;
  passedCount: number;
  totalCount: number;
  totalRuntimeMs: number;
  errorMessage?: string;
  outcomes: DuelTestCaseOutcome[];
}

/**
 * Executes a competitor's JS/TS `solve(...)` solution inside an isolated
 * null-prototype `node:vm` context with strict per-test timeouts.
 * Never exposes `process`, `require`, `fs`, `fetch`, or host globals.
 */
export function judgeCodingDuelSubmission(
  sourceCode: string,
  testCases: DuelTestCase[],
  perTestTimeoutMs = 250,
): DuelJudgeResult {
  if (!sourceCode.trim() || sourceCode.length > 50_000) {
    return {
      verdict: "Compilation Error",
      passedCount: 0,
      totalCount: testCases.length,
      totalRuntimeMs: 0,
      errorMessage: "Submission must be between 1 and 50,000 characters.",
      outcomes: [],
    };
  }

  // Create a clean null-prototype sandbox with safe pure built-ins only
  const sandbox = Object.assign(Object.create(null), {
    Math,
    JSON,
    Array,
    Object,
    Number,
    String,
    Boolean,
    Map,
    Set,
    BigInt,
    Infinity,
    NaN,
    isNaN,
    isFinite,
    parseInt,
    parseFloat,
    console: { log: () => {}, warn: () => {}, error: () => {} },
  });

  const context = vm.createContext(sandbox, {
    codeGeneration: { strings: false, wasm: false },
  });

  let solveFn: ((...args: unknown[]) => unknown) | null = null;
  try {
    const compileScript = new vm.Script(
      `"use strict";\n${sourceCode}\n;typeof solve === "function" ? solve : null;`,
      { filename: "duel_submission.js" },
    );
    const fn = compileScript.runInContext(context, { timeout: 300 });
    if (typeof fn !== "function") {
      return {
        verdict: "Compilation Error",
        passedCount: 0,
        totalCount: testCases.length,
        totalRuntimeMs: 0,
        errorMessage: "Expected a top-level function named `solve(...)`.",
        outcomes: [],
      };
    }
    solveFn = fn as (...args: unknown[]) => unknown;
  } catch (err) {
    return {
      verdict: "Compilation Error",
      passedCount: 0,
      totalCount: testCases.length,
      totalRuntimeMs: 0,
      errorMessage: err instanceof Error ? err.message : "Syntax error",
      outcomes: [],
    };
  }

  // Bind invoke helper inside context so every test call runs under vm timeout
  (sandbox as Record<string, unknown>).__solve = solveFn;

  const outcomes: DuelTestCaseOutcome[] = [];
  let passedCount = 0;
  let totalRuntimeMs = 0;
  let firstFailureVerdict: DuelVerdict | null = null;
  let firstError: string | undefined;

  for (const tc of testCases) {
    // Deep-clone args via JSON so user code cannot mutate shared test fixtures
    const clonedArgs = JSON.parse(JSON.stringify(tc.args)) as unknown[];
    (sandbox as Record<string, unknown>).__args = clonedArgs;

    const start = performance.now();
    try {
      const callScript = new vm.Script("__solve(...__args);", {
        filename: "duel_runner.js",
      });
      const actual = callScript.runInContext(context, {
        timeout: perTestTimeoutMs,
      });
      const elapsed = Number((performance.now() - start).toFixed(2));
      totalRuntimeMs += elapsed;

      const actualJson = JSON.stringify(actual);
      const expectedJson = JSON.stringify(tc.expected);
      const passed = actualJson === expectedJson;

      if (passed) {
        passedCount++;
      } else if (!firstFailureVerdict) {
        firstFailureVerdict = "Wrong Answer";
      }

      outcomes.push({
        name: tc.name,
        group: tc.group,
        isHidden: tc.isHidden,
        passed,
        runtimeMs: elapsed,
        ...(tc.isHidden
          ? {}
          : { got: actualJson ?? "undefined", expected: expectedJson }),
      });
    } catch (err) {
      const elapsed = Number((performance.now() - start).toFixed(2));
      totalRuntimeMs += elapsed;
      const msg = err instanceof Error ? err.message : "Runtime error";
      const isTimeout = msg.toLowerCase().includes("timed out");
      const v: DuelVerdict = isTimeout ? "Time Limit Exceeded" : "Runtime Error";
      if (!firstFailureVerdict) {
        firstFailureVerdict = v;
        firstError = msg;
      }
      outcomes.push({
        name: tc.name,
        group: tc.group,
        isHidden: tc.isHidden,
        passed: false,
        runtimeMs: elapsed,
        error: tc.isHidden ? v : msg,
      });
    }
  }

  const verdict: DuelVerdict =
    passedCount === testCases.length
      ? "Accepted"
      : (firstFailureVerdict ?? "Wrong Answer");

  return {
    verdict,
    passedCount,
    totalCount: testCases.length,
    totalRuntimeMs: Number(totalRuntimeMs.toFixed(2)),
    errorMessage: firstError,
    outcomes,
  };
}
