import type { DuelTestCase } from "@codearena/sandbox-runner";

export interface DuelProblemSpec {
  slug: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  topic: string;
  timeLimitMs: number;
  memoryLimitMb: number;
  statement: string;
  constraints: string[];
  examples: Array<{ input: string; output: string; explanation?: string }>;
  referenceComplexity: string;
  starterJs: string;
  testCases: DuelTestCase[];
}

export const DUEL_PROBLEMS: DuelProblemSpec[] = [
  {
    slug: "two-sum-indices",
    title: "Two Sum Indices",
    difficulty: "Easy",
    topic: "Hash Maps",
    timeLimitMs: 1000,
    memoryLimitMb: 256,
    statement:
      "Given an integer array `nums` and an integer `target`, return the indices `[i, j]` (`i < j`) of the two numbers such that `nums[i] + nums[j] === target`. Exactly one valid pair exists.",
    constraints: [
      "2 <= nums.length <= 10^4",
      "-10^9 <= nums[i], target <= 10^9",
      "Exactly one valid answer exists",
    ],
    examples: [
      { input: "nums = [2, 7, 11, 15], target = 9", output: "[0, 1]" },
      { input: "nums = [3, 2, 4], target = 6", output: "[1, 2]" },
    ],
    referenceComplexity: "Hash Map · O(n) time / O(n) space",
    starterJs: `// Export a top-level solve(nums, target) function
function solve(nums, target) {
  // Write your solution here
  return [];
}`,
    testCases: [
      { name: "Sample 1", group: "Sample", isHidden: false, args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { name: "Sample 2", group: "Sample", isHidden: false, args: [[3, 2, 4], 6], expected: [1, 2] },
      { name: "Duplicate values", group: "Boundary", isHidden: true, args: [[3, 3], 6], expected: [0, 1] },
      { name: "Negative numbers", group: "Edge", isHidden: true, args: [[-10, 4, 7, 15], 5], expected: [0, 3] },
      { name: "Zero sum", group: "Edge", isHidden: true, args: [[0, 4, 3, 0], 0], expected: [0, 3] },
      {
        name: "Large array (2,000 items)",
        group: "Performance",
        isHidden: true,
        args: [Array.from({ length: 2000 }, (_, i) => i * 2), 3994],
        expected: [1996, 1998],
      },
    ],
  },
  {
    slug: "valid-bracket-sequence",
    title: "Valid Bracket Sequence",
    difficulty: "Easy",
    topic: "Stacks",
    timeLimitMs: 1000,
    memoryLimitMb: 256,
    statement:
      "Given a string `s` consisting solely of `(`, `)`, `{`, `}`, `[`, and `]`, return `true` if every opening bracket is closed by the same type in the correct order, otherwise `false`.",
    constraints: [
      "0 <= s.length <= 10^4",
      "s consists only of bracket characters",
    ],
    examples: [
      { input: 's = "({[]})"', output: "true" },
      { input: 's = "([)]"', output: "false" },
    ],
    referenceComplexity: "Stack · O(n) time / O(n) space",
    starterJs: `function solve(s) {
  // Return true or false
  return false;
}`,
    testCases: [
      { name: "Sample 1", group: "Sample", isHidden: false, args: ["({[]})"], expected: true },
      { name: "Sample 2", group: "Sample", isHidden: false, args: ["([)]"], expected: false },
      { name: "Empty string", group: "Boundary", isHidden: true, args: [""], expected: true },
      { name: "Single closing", group: "Edge", isHidden: true, args: ["]"], expected: false },
      { name: "Unclosed opens", group: "Edge", isHidden: true, args: ["((({{"], expected: false },
      {
        name: "Deeply nested (1,000 pairs)",
        group: "Performance",
        isHidden: true,
        args: ["(".repeat(1000) + ")".repeat(1000)],
        expected: true,
      },
    ],
  },
  {
    slug: "shortest-path-grid",
    title: "Shortest Path in a Grid",
    difficulty: "Medium",
    topic: "Graph Theory (BFS)",
    timeLimitMs: 1000,
    memoryLimitMb: 256,
    statement:
      "Given an `m x n` binary grid where `0` is walkable and `1` is a wall, return the length of the shortest 4-directional path from `(0, 0)` to `(m - 1, n - 1)`. Return `-1` if no path exists.",
    constraints: [
      "1 <= m, n <= 50",
      "grid[r][c] is 0 or 1",
    ],
    examples: [
      { input: "grid = [[0,0,0],[1,1,0],[0,0,0]]", output: "4" },
      { input: "grid = [[0,1],[1,0]]", output: "-1" },
    ],
    referenceComplexity: "Breadth-First Search · O(m·n) time / O(m·n) space",
    starterJs: `function solve(grid) {
  // Return minimum step count or -1
  return -1;
}`,
    testCases: [
      { name: "Sample 1", group: "Sample", isHidden: false, args: [[[0, 0, 0], [1, 1, 0], [0, 0, 0]]], expected: 4 },
      { name: "Sample 2", group: "Sample", isHidden: false, args: [[[0, 1], [1, 0]]], expected: -1 },
      { name: "1x1 open grid", group: "Boundary", isHidden: true, args: [[[0]]], expected: 0 },
      { name: "Blocked start", group: "Edge", isHidden: true, args: [[[1, 0], [0, 0]]], expected: -1 },
      {
        name: "Detour maze",
        group: "Edge",
        isHidden: true,
        args: [
          [
            [0, 0, 0, 0],
            [1, 1, 1, 0],
            [0, 0, 0, 0],
            [0, 1, 1, 1],
            [0, 0, 0, 0],
          ],
        ],
        expected: 14,
      },
      {
        name: "10x10 open grid",
        group: "Performance",
        isHidden: true,
        args: [Array.from({ length: 10 }, () => Array.from({ length: 10 }, () => 0))],
        expected: 18,
      },
    ],
  },
];

export function getDuelProblem(slug: string): DuelProblemSpec {
  return DUEL_PROBLEMS.find((p) => p.slug === slug) ?? DUEL_PROBLEMS[0]!;
}

export function pickRandomDuelProblem(): DuelProblemSpec {
  const idx = Math.floor(Math.random() * DUEL_PROBLEMS.length);
  return DUEL_PROBLEMS[idx]!;
}

export type PresenceStatus = "connected" | "reconnecting" | "disconnected";

/**
 * Computes real opponent connectivity from server-recorded `lastSeenAt`.
 * <= 7s: connected | 7–16s: reconnecting | > 16s: disconnected
 */
export function computePresence(lastSeenAt: Date | null): PresenceStatus {
  if (!lastSeenAt) return "disconnected";
  const ageMs = Date.now() - lastSeenAt.getTime();
  if (ageMs <= 7_000) return "connected";
  if (ageMs <= 16_000) return "reconnecting";
  return "disconnected";
}

export function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `ARENA-${suffix}`;
}
