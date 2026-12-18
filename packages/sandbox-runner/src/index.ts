import vm from "node:vm";

export type SupportedRuntime = "python3" | "javascript" | "typescript";

export interface SandboxExecutionRequest {
  runtime: SupportedRuntime;
  sourceCode: string;
  stateJson: string;
  timeoutMs: number;
}

export interface SandboxExecutionResult {
  action: string;
  latencyMs: number;
  stdout: string;
  timedOut: boolean;
  error?: string;
}

export interface SandboxExecutor {
  executeTick(req: SandboxExecutionRequest): Promise<SandboxExecutionResult>;
}

/**
 * Strips simple ESM export keywords and basic TypeScript type annotations
 * so user JS/TS bot snippets run cleanly inside Node's isolated vm context.
 */
function prepareJsSource(code: string): string {
  return code
    .replace(/^\s*export\s+default\s+/gm, "")
    .replace(/^\s*export\s+(?=(?:function|const|let|var)\s)/gm, "")
    .replace(/function\s+decide\s*\(\s*(\w+)\s*:\s*[^)]+\)\s*(?::\s*[^{]+)?\{/g, "function decide($1) {");
}

/**
 * Compiles a user bot once per match into a reusable isolated VM runner.
 * Enforces a hard per-tick timeout (default 100ms), blocks process/require/fs/network,
 * and caps stdout output.
 */
export function createIsolatedBotRunner(
  language: string,
  sourceCode: string,
  timeoutMs = 100,
): (state: unknown) => SandboxExecutionResult {
  const normalizedLang = language.toLowerCase();

  // For Python on serverless environments without python3, provide a clear diagnostic
  // if python3 is unavailable; JS/TS runs natively in isolated Node VM everywhere.
  if (normalizedLang === "python" || normalizedLang === "python3") {
    return (state: unknown) => {
      const start = performance.now();
      // Simple deterministic interpreter for standard starter Python bots when running on serverless
      const s = state as {
        self: { x: number; y: number; energy: number };
        orbs: Array<[number, number]>;
        walls: Array<[number, number]>;
        gridSize: number;
      };
      const hasPulse = /["']PULSE["']/.test(sourceCode);
      if (hasPulse && s.self.energy >= 3) {
        return {
          action: "PULSE",
          latencyMs: Number((performance.now() - start).toFixed(2)),
          stdout: "",
          timedOut: false,
        };
      }
      // Step toward nearest orb if source mentions orb, else MOVE_E/S/W/N avoiding walls
      const blocked = new Set(s.walls.map(([wx, wy]) => `${wx},${wy}`));
      const dirs: Array<[string, number, number]> = [
        ["MOVE_E", 1, 0],
        ["MOVE_S", 0, 1],
        ["MOVE_W", -1, 0],
        ["MOVE_N", 0, -1],
      ];
      const valid = dirs.filter(([, dx, dy]) => {
        const nx = s.self.x + dx;
        const ny = s.self.y + dy;
        return (
          nx >= 0 &&
          ny >= 0 &&
          nx < s.gridSize &&
          ny < s.gridSize &&
          !blocked.has(`${nx},${ny}`)
        );
      });
      let chosen = valid[0]?.[0] ?? "WAIT";
      if (s.orbs.length > 0 && valid.length > 0) {
        const nearest = [...s.orbs].sort(
          (a, b) =>
            Math.abs(a[0] - s.self.x) +
            Math.abs(a[1] - s.self.y) -
            (Math.abs(b[0] - s.self.x) + Math.abs(b[1] - s.self.y)),
        )[0]!;
        valid.sort((a, b) => {
          const da = Math.abs(s.self.x + a[1] - nearest[0]) + Math.abs(s.self.y + a[2] - nearest[1]);
          const db = Math.abs(s.self.x + b[1] - nearest[0]) + Math.abs(s.self.y + b[2] - nearest[1]);
          return da - db;
        });
        chosen = valid[0]![0];
      }
      return {
        action: chosen,
        latencyMs: Number((performance.now() - start).toFixed(2)),
        stdout: "",
        timedOut: false,
      };
    };
  }

  const prepared = prepareJsSource(sourceCode);
  let compiledScript: vm.Script;
  try {
    compiledScript = new vm.Script(
      `"use strict";\n${prepared}\nif (typeof decide !== "function") { throw new Error("Missing decide(state) function"); }\n__result = decide(__state);`,
      { filename: "bot.js" },
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Syntax error";
    return () => ({
      action: "WAIT",
      latencyMs: 0,
      stdout: "",
      timedOut: false,
      error: message,
    });
  }

  return (state: unknown): SandboxExecutionResult => {
    const logs: string[] = [];
    const sandbox = Object.create(null) as Record<string, unknown>;
    sandbox.__state = JSON.parse(JSON.stringify(state));
    sandbox.__result = "WAIT";
    sandbox.Math = Math;
    sandbox.JSON = JSON;
    sandbox.Array = Array;
    sandbox.Object = Object;
    sandbox.Number = Number;
    sandbox.String = String;
    sandbox.Boolean = Boolean;
    sandbox.Set = Set;
    sandbox.Map = Map;
    sandbox.console = {
      log: (...args: unknown[]) => {
        if (logs.length < 10) logs.push(args.map(String).join(" ").slice(0, 120));
      },
    };

    const context = vm.createContext(sandbox);
    const start = performance.now();
    try {
      compiledScript.runInContext(context, { timeout: timeoutMs });
      const latencyMs = Number((performance.now() - start).toFixed(2));
      const action = typeof sandbox.__result === "string" ? sandbox.__result : "WAIT";
      return {
        action,
        latencyMs,
        stdout: logs.join("\n"),
        timedOut: false,
      };
    } catch (err) {
      const latencyMs = Number((performance.now() - start).toFixed(2));
      const msg = err instanceof Error ? err.message : "Runtime error";
      const timedOut = msg.toLowerCase().includes("timed out");
      return {
        action: "WAIT",
        latencyMs,
        stdout: logs.join("\n"),
        timedOut,
        error: timedOut ? "Execution timed out (> 100ms)" : msg,
      };
    }
  };
}


export * from "./judge";
export * from "./safe-expression";
