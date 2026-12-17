import { GRIDPULSE_CONFIG, type GridPulseAction } from "./gridpulse";
import { createRng } from "./rng";

export interface BotEntity {
  id: "A" | "B";
  x: number;
  y: number;
  energy: number;
}

export interface GridPulseBotState {
  tick: number;
  maxTicks: number;
  gridSize: number;
  self: BotEntity;
  opponents: BotEntity[];
  walls: Array<[number, number]>;
  orbs: Array<[number, number]>;
  territory: Array<Array<"A" | "B" | null>>;
}

export interface TickEvent {
  tick: number;
  bot: "A" | "B";
  action: GridPulseAction;
  valid: boolean;
  latencyMs: number;
  note?: string;
}

export interface GridPulseFrame {
  tick: number;
  botA: BotEntity;
  botB: BotEntity;
  orbs: Array<[number, number]>;
  territory: Array<Array<"A" | "B" | null>>;
  scoreA: number;
  scoreB: number;
  pulses: Array<{ x: number; y: number; team: "A" | "B" }>;
  events: TickEvent[];
}

export interface GridPulseMatchResult {
  seed: number;
  winner: "A" | "B" | "DRAW";
  scoreA: number;
  scoreB: number;
  energyA: number;
  energyB: number;
  walls: Array<[number, number]>;
  frames: GridPulseFrame[];
  avgLatencyMsA: number;
  maxLatencyMsA: number;
  invalidActionsA: number;
}

export interface BotDecisionOutput {
  action: string;
  latencyMs: number;
  timedOut?: boolean;
  error?: string;
}

export type BotController = (
  state: GridPulseBotState,
) => Promise<BotDecisionOutput> | BotDecisionOutput;

const VALID_ACTIONS = new Set<GridPulseAction>([
  "MOVE_N",
  "MOVE_S",
  "MOVE_E",
  "MOVE_W",
  "DASH_N",
  "DASH_S",
  "DASH_E",
  "DASH_W",
  "PULSE",
  "WAIT",
]);

const DIR_DELTAS: Record<string, [number, number]> = {
  N: [0, -1],
  S: [0, 1],
  E: [1, 0],
  W: [-1, 0],
};

function generateSymmetricMap(seed: number) {
  const N = GRIDPULSE_CONFIG.gridSize;
  const rng = createRng(seed);
  const wallSet = new Set<string>();
  const walls: Array<[number, number]> = [];
  const orbs: Array<[number, number]> = [];

  const isSpawnZone = (x: number, y: number) =>
    (x <= 2 && y <= 2) || (x >= N - 3 && y >= N - 3);

  // Place 9 pairs of symmetric walls
  let attempts = 0;
  while (walls.length < 18 && attempts < 120) {
    attempts++;
    const x = Math.floor(rng() * N);
    const y = Math.floor(rng() * N);
    const mx = N - 1 - x;
    const my = N - 1 - y;
    const k1 = `${x},${y}`;
    const k2 = `${mx},${my}`;
    if (isSpawnZone(x, y) || wallSet.has(k1) || wallSet.has(k2)) continue;
    wallSet.add(k1);
    walls.push([x, y]);
    if (k1 !== k2) {
      wallSet.add(k2);
      walls.push([mx, my]);
    }
  }

  // Place 5 pairs of symmetric energy orbs
  const orbSet = new Set<string>();
  attempts = 0;
  while (orbs.length < 10 && attempts < 120) {
    attempts++;
    const x = Math.floor(rng() * N);
    const y = Math.floor(rng() * N);
    const mx = N - 1 - x;
    const my = N - 1 - y;
    const k1 = `${x},${y}`;
    const k2 = `${mx},${my}`;
    if (
      isSpawnZone(x, y) ||
      wallSet.has(k1) ||
      wallSet.has(k2) ||
      orbSet.has(k1)
    ) {
      continue;
    }
    orbSet.add(k1);
    orbs.push([x, y]);
    if (k1 !== k2) {
      orbSet.add(k2);
      orbs.push([mx, my]);
    }
  }

  return { walls, wallSet, orbs, rng };
}

function cloneTerritory(
  grid: Array<Array<"A" | "B" | null>>,
): Array<Array<"A" | "B" | null>> {
  return grid.map((row) => [...row]);
}

function countScores(grid: Array<Array<"A" | "B" | null>>) {
  let scoreA = 0;
  let scoreB = 0;
  for (const row of grid) {
    for (const cell of row) {
      if (cell === "A") scoreA++;
      else if (cell === "B") scoreB++;
    }
  }
  return { scoreA, scoreB };
}

export async function runGridPulseMatch(params: {
  seed: number;
  botA: BotController;
  botB: BotController;
  maxTicks?: number;
}): Promise<GridPulseMatchResult> {
  const N = GRIDPULSE_CONFIG.gridSize;
  const maxTicks = params.maxTicks ?? GRIDPULSE_CONFIG.maxTicks;
  const { walls, wallSet, orbs, rng } = generateSymmetricMap(params.seed);

  const territory: Array<Array<"A" | "B" | null>> = Array.from({ length: N }, () =>
    Array.from({ length: N }, () => null),
  );

  const botA: BotEntity = { id: "A", x: 1, y: 1, energy: 2 };
  const botB: BotEntity = { id: "B", x: N - 2, y: N - 2, energy: 2 };
  territory[botA.y]![botA.x] = "A";
  territory[botB.y]![botB.x] = "B";

  const frames: GridPulseFrame[] = [];
  let totalLatencyA = 0;
  let maxLatencyA = 0;
  let invalidActionsA = 0;

  const isPassable = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < N && y < N && !wallSet.has(`${x},${y}`);

  for (let tick = 1; tick <= maxTicks; tick++) {
    const stateA: GridPulseBotState = {
      tick,
      maxTicks,
      gridSize: N,
      self: { ...botA },
      opponents: [{ ...botB }],
      walls: walls.map((w) => [w[0], w[1]]),
      orbs: orbs.map((o) => [o[0], o[1]]),
      territory: cloneTerritory(territory),
    };
    const stateB: GridPulseBotState = {
      tick,
      maxTicks,
      gridSize: N,
      self: { ...botB },
      opponents: [{ ...botA }],
      walls: walls.map((w) => [w[0], w[1]]),
      orbs: orbs.map((o) => [o[0], o[1]]),
      territory: cloneTerritory(territory),
    };

    const [decA, decB] = await Promise.all([
      Promise.resolve(params.botA(stateA)),
      Promise.resolve(params.botB(stateB)),
    ]);

    totalLatencyA += decA.latencyMs;
    if (decA.latencyMs > maxLatencyA) maxLatencyA = decA.latencyMs;

    const events: TickEvent[] = [];
    const pulses: Array<{ x: number; y: number; team: "A" | "B" }> = [];

    const applyAction = (
      bot: BotEntity,
      raw: BotDecisionOutput,
    ) => {
      const normalized = raw.action?.trim().toUpperCase() as GridPulseAction;
      let valid = !raw.timedOut && !raw.error && VALID_ACTIONS.has(normalized);
      let action: GridPulseAction = valid ? normalized : "WAIT";
      let note = raw.timedOut
        ? "Timeout > 100ms (defaulted to WAIT)"
        : raw.error
          ? `Error: ${raw.error}`
          : undefined;

      if (!valid && bot.id === "A") invalidActionsA++;

      if (action === "WAIT") {
        bot.energy = Math.min(GRIDPULSE_CONFIG.maxEnergy, bot.energy + 1);
      } else if (action === "PULSE") {
        if (bot.energy >= GRIDPULSE_CONFIG.costs.PULSE) {
          bot.energy -= GRIDPULSE_CONFIG.costs.PULSE;
          pulses.push({ x: bot.x, y: bot.y, team: bot.id });
          for (let dx = -1; dx <= 1; dx++) {
            for (let dy = -1; dy <= 1; dy++) {
              const nx = bot.x + dx;
              const ny = bot.y + dy;
              if (isPassable(nx, ny)) {
                territory[ny]![nx] = bot.id;
              }
            }
          }
          note = "3×3 PULSE burst";
        } else {
          valid = false;
          if (bot.id === "A") invalidActionsA++;
          action = "WAIT";
          bot.energy = Math.min(GRIDPULSE_CONFIG.maxEnergy, bot.energy + 1);
          note = "Insufficient energy for PULSE";
        }
      } else if (action.startsWith("MOVE_")) {
        const dir = action.slice(5);
        const delta = DIR_DELTAS[dir];
        if (delta) {
          const nx = bot.x + delta[0];
          const ny = bot.y + delta[1];
          if (isPassable(nx, ny)) {
            bot.x = nx;
            bot.y = ny;
            territory[ny]![nx] = bot.id;
          } else {
            note = "Blocked by wall/boundary";
          }
        }
      } else if (action.startsWith("DASH_")) {
        const dir = action.slice(5);
        const delta = DIR_DELTAS[dir];
        if (delta && bot.energy >= GRIDPULSE_CONFIG.costs.DASH) {
          const nx = bot.x + delta[0] * 2;
          const ny = bot.y + delta[1] * 2;
          if (isPassable(nx, ny)) {
            bot.energy -= GRIDPULSE_CONFIG.costs.DASH;
            bot.x = nx;
            bot.y = ny;
            territory[ny]![nx] = bot.id;
            note = "DASH leap";
          } else {
            note = "DASH blocked";
          }
        } else {
          valid = false;
          if (bot.id === "A") invalidActionsA++;
          action = "WAIT";
          bot.energy = Math.min(GRIDPULSE_CONFIG.maxEnergy, bot.energy + 1);
          note = "Insufficient energy for DASH";
        }
      }

      // Collect orb if standing on one
      const orbIdx = orbs.findIndex(([ox, oy]) => ox === bot.x && oy === bot.y);
      if (orbIdx !== -1) {
        orbs.splice(orbIdx, 1);
        bot.energy = Math.min(GRIDPULSE_CONFIG.maxEnergy, bot.energy + 2);
        note = note ? `${note} · +2 Orb` : "Energy Orb collected (+2)";
      }

      events.push({
        tick,
        bot: bot.id,
        action,
        valid,
        latencyMs: Number(raw.latencyMs.toFixed(2)),
        note,
      });
    };

    applyAction(botA, decA);
    applyAction(botB, decB);

    // Respawn symmetric orbs periodically to keep energy economy dynamic
    if (tick % 25 === 0 && orbs.length <= 6) {
      for (let tries = 0; tries < 20; tries++) {
        const x = Math.floor(rng() * N);
        const y = Math.floor(rng() * N);
        const mx = N - 1 - x;
        const my = N - 1 - y;
        if (isPassable(x, y) && isPassable(mx, my)) {
          orbs.push([x, y]);
          if (x !== mx || y !== my) orbs.push([mx, my]);
          break;
        }
      }
    }

    const { scoreA, scoreB } = countScores(territory);
    frames.push({
      tick,
      botA: { ...botA },
      botB: { ...botB },
      orbs: orbs.map((o) => [o[0], o[1]]),
      territory: cloneTerritory(territory),
      scoreA,
      scoreB,
      pulses,
      events,
    });
  }

  const final = countScores(territory);
  let winner: "A" | "B" | "DRAW" = "DRAW";
  if (final.scoreA > final.scoreB) winner = "A";
  else if (final.scoreB > final.scoreA) winner = "B";
  else if (botA.energy > botB.energy) winner = "A";
  else if (botB.energy > botA.energy) winner = "B";

  return {
    seed: params.seed,
    winner,
    scoreA: final.scoreA,
    scoreB: final.scoreB,
    energyA: botA.energy,
    energyB: botB.energy,
    walls,
    frames,
    avgLatencyMsA: Number((totalLatencyA / maxTicks).toFixed(2)),
    maxLatencyMsA: Number(maxLatencyA.toFixed(2)),
    invalidActionsA,
  };
}
