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
