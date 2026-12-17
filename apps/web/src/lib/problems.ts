export interface PracticeProblem {
  slug: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  topic: string;
  timeLimitMs: number;
  statement: string;
  examples: Array<{ input: string; output: string; explanation?: string }>;
  hints: [string, string, string, string]; // Level 1..4 progressive hints
  starterJs: string;
  testCases: Array<{
    name: string;
    args: unknown[];
    expected: unknown;
  }>;
}

export const PRACTICE_PROBLEMS: PracticeProblem[] = [
  {
    slug: "two-sum-indices",
    title: "Two Sum Indices",
    difficulty: "Easy",
    topic: "Hash Maps",
    timeLimitMs: 1000,
    statement:
      "Given an array of integers `nums` and an integer `target`, return the indices `[i, j]` (`i < j`) of the two numbers such that they add up to `target`. Exactly one valid pair exists.",
    examples: [
      {
        input: "nums = [2, 7, 11, 15], target = 9",
        output: "[0, 1]",
        explanation: "nums[0] + nums[1] = 2 + 7 = 9.",
      },
      {
        input: "nums = [3, 2, 4], target = 6",
        output: "[1, 2]",
      },
    ],
    hints: [
      "Level 1 (Conceptual): Instead of checking every pair in O(n²), think about what value you need to have seen earlier when looking at `nums[i]`.",
      "Level 2 (Algorithmic): Store previously visited numbers in a Map mapping `value -> index`. For each element, check if `target - value` is already in the Map.",
      "Level 3 (Implementation): Iterate `i` from `0` to `nums.length - 1`. Compute `const need = target - nums[i]`. If `seen.has(need)` return `[seen.get(need), i]`, otherwise `seen.set(nums[i], i)`.",
      "Level 4 (Full Explanation): A single pass with a hash map runs in O(n) time and O(n) space because each lookup and insertion is O(1) amortized.",
    ],
    starterJs: `function solve(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}`,
    testCases: [
      { name: "Basic pair", args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { name: "Middle elements", args: [[3, 2, 4], 6], expected: [1, 2] },
      { name: "Duplicates", args: [[3, 3], 6], expected: [0, 1] },
      { name: "Negatives", args: [[-4, 1, 7, 10], 6], expected: [0, 3] },
    ],
  },
  {
    slug: "valid-bracket-sequence",
    title: "Valid Bracket Sequence",
    difficulty: "Easy",
    topic: "Stacks",
    timeLimitMs: 1000,
    statement:
      "Given a string `s` containing only the characters `(`, `)`, `{`, `}`, `[` and `]`, return `true` if the input string is validly nested and closed, or `false` otherwise.",
    examples: [
      { input: 's = "({[]})"', output: "true" },
      { input: 's = "([)]"', output: "false" },
    ],
    hints: [
      "Level 1 (Conceptual): The most recently opened bracket must be the first one to close (Last-In, First-Out).",
      "Level 2 (Algorithmic): Push opening brackets onto a stack. When seeing a closing bracket, pop from the stack and verify it matches.",
      "Level 3 (Implementation): Keep a map `{ ')': '(', ']': '[', '}': '{' }`. At the end, return `stack.length === 0`.",
      "Level 4 (Full Explanation): Each character is pushed/popped at most once, giving O(n) time and O(n) worst-case space.",
    ],
    starterJs: `function solve(s) {
  const stack = [];
  const pairs = { ")": "(", "]": "[", "}": "{" };
  for (const ch of s) {
    if (ch in pairs) {
      if (stack.pop() !== pairs[ch]) return false;
    } else {
      stack.push(ch);
    }
  }
  return stack.length === 0;
}`,
    testCases: [
      { name: "Nested valid", args: ["({[]})"], expected: true },
      { name: "Interleaved invalid", args: ["([)]"], expected: false },
      { name: "Empty string", args: [""], expected: true },
      { name: "Unclosed", args: ["((("], expected: false },
    ],
  },
  {
    slug: "shortest-path-grid",
    title: "Shortest Path in a Grid",
    difficulty: "Medium",
    topic: "Graph Theory (BFS)",
    timeLimitMs: 1500,
    statement:
      "Given an `m x n` binary grid where `0` is walkable and `1` is a wall, return the length (number of steps) of the shortest 4-directional path from `(0, 0)` to `(m - 1, n - 1)`. Return `-1` if no path exists.",
    examples: [
      {
        input: "grid = [[0,0,0],[1,1,0],[0,0,0]]",
        output: "4",
        explanation: "(0,0) -> (0,1) -> (0,2) -> (1,2) -> (2,2) takes 4 steps.",
      },
    ],
    hints: [
      "Level 1 (Conceptual): Every move costs 1 step. Which graph traversal guarantees discovering the shortest path in an unweighted grid?",
      "Level 2 (Algorithmic): Run Breadth-First Search (BFS) starting from `(0, 0)` with distance `0`, tracking visited cells.",
      "Level 3 (Implementation): Check if `grid[0][0] === 1` or target is `1`. Use a queue of `[r, c, dist]` and explore the 4 neighbors `[1,0], [-1,0], [0,1], [0,-1]`.",
      "Level 4 (Full Explanation): BFS explores cells in non-decreasing order of distance, so the first time `(m-1, n-1)` is dequeued gives the exact shortest path in O(m * n) time.",
    ],
    starterJs: `function solve(grid) {
  const m = grid.length, n = grid[0].length;
  if (grid[0][0] === 1 || grid[m - 1][n - 1] === 1) return -1;
  const q = [[0, 0, 0]];
  const seen = new Set(["0,0"]);
  const dirs = [[1,0],[-1,0],[0,1],[0,-1]];
  for (let head = 0; head < q.length; head++) {
    const [r, c, d] = q[head];
    if (r === m - 1 && c === n - 1) return d;
    for (const [dr, dc] of dirs) {
      const nr = r + dr, nc = c + dc;
      const key = nr + "," + nc;
      if (nr >= 0 && nc >= 0 && nr < m && nc < n && grid[nr][nc] === 0 && !seen.has(key)) {
        seen.add(key);
        q.push([nr, nc, d + 1]);
      }
    }
  }
  return -1;
}`,
    testCases: [
      {
        name: "3x3 corridor",
        args: [[[0, 0, 0], [1, 1, 0], [0, 0, 0]]],
        expected: 4,
      },
      {
        name: "Blocked exit",
        args: [[[0, 1], [1, 0]]],
        expected: -1,
      },
      {
        name: "Single cell",
        args: [[[0]]],
        expected: 0,
      },
    ],
  },
  {
    slug: "max-energy-window",
    title: "Max Energy Subarray",
    difficulty: "Medium",
    topic: "Sliding Window",
    timeLimitMs: 1000,
    statement:
      "Given an array of tile energy values `orbs` and a window size `k`, return the maximum sum of any contiguous subarray of length `k`.",
    examples: [
      { input: "orbs = [2, 1, 5, 1, 3, 2], k = 3", output: "9", explanation: "[5, 1, 3] sums to 9." },
    ],
    hints: [
      "Level 1 (Conceptual): When shifting a window of length `k` right by 1, only one element enters and one element leaves.",
      "Level 2 (Algorithmic): Compute the sum of the first `k` elements, then slide the window adding `orbs[i]` and subtracting `orbs[i - k]`.",
      "Level 3 (Implementation): Track `best = Math.max(best, windowSum)` at each step.",
      "Level 4 (Full Explanation): Sliding window reduces O(n*k) brute force down to O(n) time and O(1) space.",
    ],
    starterJs: `function solve(orbs, k) {
  let sum = 0;
  for (let i = 0; i < k; i++) sum += orbs[i];
  let best = sum;
  for (let i = k; i < orbs.length; i++) {
    sum += orbs[i] - orbs[i - k];
    if (sum > best) best = sum;
  }
  return best;
}`,
    testCases: [
      { name: "Standard window", args: [[2, 1, 5, 1, 3, 2], 3], expected: 9 },
      { name: "Window size 2", args: [[2, 3, 4, 1, 5], 2], expected: 7 },
      { name: "Full array", args: [[4, 2, 1], 3], expected: 7 },
    ],
  },
];

export function getProblemBySlug(slug: string): PracticeProblem | undefined {
  return PRACTICE_PROBLEMS.find((p) => p.slug === slug);
}
