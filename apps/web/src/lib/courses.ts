import { FLAGHEIST_STARTER_JS } from "@codearena/game-core";

export interface CourseMission {
  slug: string;
  trackSlug: string;
  title: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  game: "gridpulse" | "flagheist";
  opponent: "wanderer" | "greedy" | "tactical" | "runner" | "interceptor";
  seed: number;
  xp: number;
  briefing: string;
  concept: string;
  targetScore: number;
  requireWin: boolean;
  requirePulseCount?: number;
  hints: [string, string, string];
  starterCode: string;
}

export interface CourseTrack {
  slug: string;
  number: number;
  title: string;
  tier: "FREE" | "PRO";
  subtitle: string;
  accent: string;
  missions: CourseMission[];
}

const GRIDPULSE_MISSION_STARTER = `function decide(state) {
  const { self, walls, orbs, territory, gridSize } = state;
  const wallSet = new Set(walls.map(([x, y]) => x + "," + y));
  const isFree = (x, y) =>
    x >= 0 && y >= 0 && x < gridSize && y < gridSize && !wallSet.has(x + "," + y);

  if (self.energy >= 3) return "PULSE";

  const dirs = [
    ["MOVE_N", 0, -1],
    ["MOVE_E", 1, 0],
    ["MOVE_S", 0, 1],
    ["MOVE_W", -1, 0],
  ].filter(([, dx, dy]) => isFree(self.x + dx, self.y + dy));

  if (dirs.length === 0) return "WAIT";

  if (orbs.length > 0) {
    const [ox, oy] = orbs[0];
    dirs.sort(
      (a, b) =>
        Math.abs(self.x + a[1] - ox) + Math.abs(self.y + a[2] - oy) -
        (Math.abs(self.x + b[1] - ox) + Math.abs(self.y + b[2] - oy)),
    );
    return dirs[0][0];
  }

  const unclaimed = dirs.filter(([, dx, dy]) => territory[self.y + dy]?.[self.x + dx] !== self.id);
  const pool = unclaimed.length > 0 ? unclaimed : dirs;
  return pool[state.tick % pool.length][0];
}`;

export const COURSE_TRACKS: CourseTrack[] = [
  {
    slug: "movement-foundations",
    number: 1,
    title: "Track 1 — Autonomous Movement Foundations",
    tier: "FREE",
    subtitle:
      "Master coordinate geometry, wall avoidance, energy economy, and PULSE timing on GridPulse.",
    accent: "#F97316",
    missions: [
      {
        slug: "safe-navigation",
        trackSlug: "movement-foundations",
        title: "Mission 1.1: Wall-Avoidance Patrol",
        difficulty: "Beginner",
        game: "gridpulse",
        opponent: "wanderer",
        seed: 101001,
        xp: 100,
        briefing:
          "Build a safe navigator that checks grid bounds and walls before stepping, claiming at least 18 tiles across 150 ticks.",
        concept: "Bounds Checking & Wall Sets — O(1) lookup via Set(`${x},${y}`).",
        targetScore: 18,
        requireWin: false,
        hints: [
          "Build a `Set` of wall coordinates (`walls.map(([x, y]) => x + ',' + y)`) so checking if a tile is blocked takes O(1) time.",
          "Filter the 4 cardinal directions (`MOVE_N/E/S/W`) to keep only in-bounds, non-wall neighbors.",
          "Prefer neighbors where `territory[ny][nx] !== self.id` to steadily expand your territory.",
        ],
        starterCode: GRIDPULSE_MISSION_STARTER,
      },
      {
        slug: "orb-harvester",
        trackSlug: "movement-foundations",
        title: "Mission 1.2: Energy Economy & PULSE",
        difficulty: "Beginner",
        game: "gridpulse",
        opponent: "wanderer",
        seed: 101002,
        xp: 150,
        briefing:
          "Collect glowing Energy Orbs and trigger `PULSE` (3×3 area claim) at least twice while finishing with ≥ 30 tiles.",
        concept: "Manhattan Distance Targeting & 3-Energy PULSE Threshold.",
        targetScore: 30,
        requireWin: false,
        requirePulseCount: 2,
        hints: [
          "Sort `state.orbs` by Manhattan distance `Math.abs(ox - self.x) + Math.abs(oy - self.y)` to always chase the closest orb.",
          "Whenever `self.energy >= 3`, return `'PULSE'` to claim up to 9 tiles in a single tick.",
          "Check `territory` around `self` so you trigger `PULSE` in open unclaimed areas rather than corners.",
        ],
        starterCode: GRIDPULSE_MISSION_STARTER,
      },
      {
        slug: "capstone-wanderer",
        trackSlug: "movement-foundations",
        title: "Capstone 1.3: Defeat Wanderer",
        difficulty: "Beginner",
        game: "gridpulse",
        opponent: "wanderer",
        seed: 101003,
        xp: 200,
        briefing:
          "Put movement, orb harvesting, and PULSE together to defeat the Tier 1 Wanderer bot on Seed #101003.",
        concept: "Complete State Machine — Harvest → Pulse → Expand.",
        targetScore: 35,
        requireWin: true,
        hints: [
          "Always pick the nearest orb instead of `orbs[0]`.",
          "Trigger `PULSE` as soon as you reach 3 energy and have ≥ 3 gainable tiles in your 3×3 neighborhood.",
          "When no orbs are nearby, step toward unclaimed or opponent-owned tiles.",
        ],
        starterCode: GRIDPULSE_MISSION_STARTER,
      },
    ],
  },
  {
    slug: "pathfinding-graphs",
    number: 2,
    title: "Track 2 — Pathfinding & Territory Heuristics",
    tier: "PRO",
    subtitle:
      "Upgrade from greedy movement to nearest-orb sorting, DASH sprints, and territory frontiers.",
    accent: "#2563EB",
    missions: [
      {
        slug: "greedy-intercept",
        trackSlug: "pathfinding-graphs",
        title: "Mission 2.1: Nearest-Orb Interception",
        difficulty: "Intermediate",
        game: "gridpulse",
        opponent: "greedy",
        seed: 202001,
        xp: 150,
        briefing:
          "Out-harvest Greedy Collector by sorting all visible orbs by distance and claiming at least 40 tiles.",
        concept: "Heuristic Sorting & Frontier Expansion.",
        targetScore: 40,
        requireWin: false,
        hints: [
          "Compute distance to every orb in `state.orbs` and pick the minimum.",
          "Don't waste `PULSE` when surrounded mostly by your own tiles — count non-self tiles in the 3×3 box first.",
          "Steal opponent tiles (`territory[ny][nx] === 'B'`) whenever tied on distance!",
        ],
        starterCode: GRIDPULSE_MISSION_STARTER,
      },
      {
        slug: "dash-sprint",
        trackSlug: "pathfinding-graphs",
        title: "Mission 2.2: DASH Timing & Contested Orbs",
        difficulty: "Intermediate",
        game: "gridpulse",
        opponent: "greedy",
        seed: 202002,
        xp: 200,
        briefing:
          "Use `DASH_N/S/E/W` (2 energy, 2 tiles) to snatch contested orbs and finish with ≥ 45 tiles against Greedy Collector.",
        concept: "2-Tile Leapfrog Positioning & Energy Budgeting.",
        targetScore: 45,
        requireWin: false,
        hints: [
          "If an orb is exactly 2 tiles away along an axis and `self.energy >= 2`, `DASH` lands directly on it and refunds +2 energy!",
          "Verify both the intermediate tile and landing tile are not walls.",
          "Combine `DASH` orb grabs with 4+ tile `PULSE` bursts.",
        ],
        starterCode: GRIDPULSE_MISSION_STARTER,
      },
      {
        slug: "capstone-greedy",
        trackSlug: "pathfinding-graphs",
        title: "Capstone 2.3: Defeat Greedy Collector",
        difficulty: "Intermediate",
        game: "gridpulse",
        opponent: "greedy",
        seed: 202003,
        xp: 250,
        briefing:
          "Defeat the Tier 2 Greedy Collector on fixed Seed #202003 to earn your Track 2 Certificate.",
        concept: "Balanced Offense & Energy Efficiency.",
        targetScore: 45,
        requireWin: true,
        hints: [
          "Only `PULSE` when at least 4 tiles in your 3×3 radius are not owned by you.",
          "Use `DASH` when aligned 2 tiles from an orb to deny it from Greedy Collector.",
          "Prioritize stepping onto opponent-owned tiles (`-1` for them, `+1` for you = `+2` net swing!).",
        ],
        starterCode: GRIDPULSE_MISSION_STARTER,
      },
    ],
  },
  {
    slug: "adversarial-strategy",
    number: 3,
    title: "Track 3 — Adversarial AI & FlagHeist",
    tier: "PRO",
    subtitle:
      "Master opponent prediction, FlagHeist Capture the Flag interception, and Tactical Hunter counters.",
    accent: "#10B981",
    missions: [
      {
        slug: "frontier-pulse",
        trackSlug: "adversarial-strategy",
        title: "Mission 3.1: Contested Frontier Dominance",
        difficulty: "Advanced",
        game: "gridpulse",
        opponent: "tactical",
        seed: 303001,
        xp: 200,
        briefing:
          "Hold your own against Tier 3 Tactical Hunter and claim at least 45 tiles on Seed #303001.",
        concept: "Weighted 3×3 PULSE Valuation (Enemy Tiles = 2× Value).",
        targetScore: 45,
        requireWin: false,
        hints: [
          "Score each 3×3 `PULSE` candidate: +2 for enemy tile, +1 for neutral tile, 0 for own tile.",
          "Trigger `PULSE` when weighted value >= 6.",
          "Follow the opponent's trail to overwrite their territory with a single `PULSE`.",
        ],
        starterCode: GRIDPULSE_MISSION_STARTER,
      },
      {
        slug: "flagheist-runner",
        trackSlug: "adversarial-strategy",
        title: "Mission 3.2: FlagHeist Capture & TAG",
        difficulty: "Advanced",
        game: "flagheist",
        opponent: "runner",
        seed: 303002,
        xp: 250,
        briefing:
          "Switch to FlagHeist! Steal the Cobalt flag and score at least 1 capture against Flag Runner on Seed #303002.",
        concept: "Dual-Objective State Machine — Capture vs Intercept.",
        targetScore: 1,
        requireWin: false,
        hints: [
          "When `self.carryingFlag` is true, path straight to `state.myBase`; otherwise path to `state.enemyFlagPos`.",
          "If `opponent.carryingFlag` and Manhattan distance <= 2 with `self.energy >= 2`, emit `'TAG'`!",
          "Use `DASH` along open corridors to outrun the opponent.",
        ],
        starterCode: FLAGHEIST_STARTER_JS,
      },
      {
        slug: "capstone-tactical",
        trackSlug: "adversarial-strategy",
        title: "Capstone 3.3: Defeat Tactical Hunter",
        difficulty: "Advanced",
        game: "gridpulse",
        opponent: "tactical",
        seed: 303003,
        xp: 300,
        briefing:
          "Defeat Tier 3 Tactical Hunter on Seed #303003 to complete Track 3 and earn your Adversarial AI Certificate.",
        concept: "Endgame Territory Locking & Net-Swing Optimization.",
        targetScore: 50,
        requireWin: true,
        hints: [
          "In the final 15 ticks, spend any remaining energy on `PULSE` even for 2–3 tiles.",
          "Prefer enemy tiles over neutral tiles whenever moving — flipping an enemy tile is a 2-point swing.",
          "Intercept orbs closest to the center of the board first.",
        ],
        starterCode: GRIDPULSE_MISSION_STARTER,
      },
    ],
  },
];

export function getTrack(slug: string): CourseTrack | undefined {
  return COURSE_TRACKS.find((t) => t.slug === slug);
}

export function getMission(
  trackSlug: string,
  missionSlug: string,
): { track: CourseTrack; mission: CourseMission } | undefined {
  const track = getTrack(trackSlug);
  if (!track) return undefined;
  const mission = track.missions.find((m) => m.slug === missionSlug);
  if (!mission) return undefined;
  return { track, mission };
}
