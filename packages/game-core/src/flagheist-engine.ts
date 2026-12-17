import { createRng } from "./rng";
import {
  FLAGHEIST_CONFIG,
  type FlagHeistAction,
  type FlagHeistBotEntity,
  type FlagHeistBotState,
  type FlagHeistFrame,
  type FlagHeistMatchResult,
} from "./flagheist";

export type FlagHeistController = (
  state: FlagHeistBotState,
) => Promise<{ action: string; latencyMs?: number }> | { action: string; latencyMs?: number };

const VALID_ACTIONS = new Set<string>([
  "MOVE_N",
  "MOVE_S",
  "MOVE_E",
  "MOVE_W",
  "DASH_N",
  "DASH_S",
  "DASH_E",
  "DASH_W",
  "TAG",
  "WAIT",
]);

function generateSymmetricWalls(seed: number): Array<[number, number]> {
  const rng = createRng(seed ^ 0x5f3759df);
  const N = FLAGHEIST_CONFIG.gridSize;
  const walls: Array<[number, number]> = [];
  const used = new Set<string>(["1,7", "13,7", "2,7", "12,7", "7,7"]);

  for (let i = 0; i < 12; i++) {
    const x = 3 + Math.floor(rng() * 5);
    const y = 1 + Math.floor(rng() * (N - 2));
    const mx = N - 1 - x;
    const my = N - 1 - y;
    const k1 = `${x},${y}`;
    const k2 = `${mx},${my}`;
    if (!used.has(k1) && !used.has(k2)) {
      used.add(k1);
      used.add(k2);
      walls.push([x, y], [mx, my]);
    }
  }
  return walls;
}

function stepEntity(
  bot: FlagHeistBotEntity,
  action: FlagHeistAction,
  wallSet: Set<string>,
): void {
  const N = FLAGHEIST_CONFIG.gridSize;
  const dirMap: Record<string, [number, number, number]> = {
    MOVE_N: [0, -1, 1],
    MOVE_S: [0, 1, 1],
    MOVE_E: [1, 0, 1],
    MOVE_W: [-1, 0, 1],
    DASH_N: [0, -1, 2],
    DASH_S: [0, 1, 2],
    DASH_E: [1, 0, 2],
    DASH_W: [-1, 0, 2],
  };

  if (action === "WAIT") {
    bot.energy = Math.min(FLAGHEIST_CONFIG.maxEnergy, bot.energy + 1);
    return;
  }

  const move = dirMap[action];
  if (!move) return;

  const [dx, dy, dist] = move;
  if (dist === 2) {
    if (bot.energy < FLAGHEIST_CONFIG.costs.DASH) return;
    bot.energy -= FLAGHEIST_CONFIG.costs.DASH;
  }

  for (let s = 0; s < dist; s++) {
    const nx = bot.x + dx;
    const ny = bot.y + dy;
    if (nx < 0 || ny < 0 || nx >= N || ny >= N) break;
    if (wallSet.has(`${nx},${ny}`)) break;
    bot.x = nx;
    bot.y = ny;
  }
}

export async function runFlagHeistMatch(opts: {
  seed: number;
  botA: FlagHeistController;
  botB: FlagHeistController;
  maxTicks?: number;
}): Promise<FlagHeistMatchResult> {
  const maxTicks = opts.maxTicks ?? FLAGHEIST_CONFIG.maxTicks;
  const walls = generateSymmetricWalls(opts.seed);
  const wallSet = new Set(walls.map(([x, y]) => `${x},${y}`));

  const botA: FlagHeistBotEntity = {
    id: "A",
    x: FLAGHEIST_CONFIG.baseA[0],
    y: FLAGHEIST_CONFIG.baseA[1],
    energy: 2,
    carryingFlag: false,
  };
  const botB: FlagHeistBotEntity = {
    id: "B",
    x: FLAGHEIST_CONFIG.baseB[0],
    y: FLAGHEIST_CONFIG.baseB[1],
    energy: 2,
    carryingFlag: false,
  };

  let capturesA = 0;
  let capturesB = 0;
  const frames: FlagHeistFrame[] = [];

  for (let tick = 1; tick <= maxTicks; tick++) {
    // Passive +1 energy every 5 ticks
    if (tick % 5 === 0) {
      botA.energy = Math.min(FLAGHEIST_CONFIG.maxEnergy, botA.energy + 1);
      botB.energy = Math.min(FLAGHEIST_CONFIG.maxEnergy, botB.energy + 1);
    }

    const flagA: [number, number] = botB.carryingFlag
      ? [botB.x, botB.y]
      : [...FLAGHEIST_CONFIG.baseA];
    const flagB: [number, number] = botA.carryingFlag
      ? [botA.x, botA.y]
      : [...FLAGHEIST_CONFIG.baseB];

    const stateA: FlagHeistBotState = {
      tick,
      maxTicks,
      gridSize: FLAGHEIST_CONFIG.gridSize,
      self: { ...botA },
      opponent: { ...botB },
      myBase: [...FLAGHEIST_CONFIG.baseA],
      enemyBase: [...FLAGHEIST_CONFIG.baseB],
      myFlagPos: flagA,
      enemyFlagPos: flagB,
      walls,
      capturesA,
      capturesB,
    };

    const stateB: FlagHeistBotState = {
      tick,
      maxTicks,
      gridSize: FLAGHEIST_CONFIG.gridSize,
      self: { ...botB },
      opponent: { ...botA },
      myBase: [...FLAGHEIST_CONFIG.baseB],
      enemyBase: [...FLAGHEIST_CONFIG.baseA],
      myFlagPos: flagB,
      enemyFlagPos: flagA,
      walls,
      capturesA,
      capturesB,
    };

    const [resA, resB] = await Promise.all([
      Promise.resolve(opts.botA(stateA)).catch(() => ({ action: "WAIT" })),
      Promise.resolve(opts.botB(stateB)).catch(() => ({ action: "WAIT" })),
    ]);

    const actA: FlagHeistAction = VALID_ACTIONS.has(resA.action)
      ? (resA.action as FlagHeistAction)
      : "WAIT";
    const actB: FlagHeistAction = VALID_ACTIONS.has(resB.action)
      ? (resB.action as FlagHeistAction)
      : "WAIT";

    stepEntity(botA, actA, wallSet);
    stepEntity(botB, actB, wallSet);

    // Resolve TAG (range <= 2 Manhattan distance, costs 2 energy)
    let tagEvent: { by: "A" | "B"; x: number; y: number } | null = null;
    const dist = Math.abs(botA.x - botB.x) + Math.abs(botA.y - botB.y);
    if (actA === "TAG" && botA.energy >= FLAGHEIST_CONFIG.costs.TAG) {
      botA.energy -= FLAGHEIST_CONFIG.costs.TAG;
      if (dist <= 2) {
        tagEvent = { by: "A", x: botB.x, y: botB.y };
        botB.carryingFlag = false;
        botB.x = FLAGHEIST_CONFIG.baseB[0];
        botB.y = FLAGHEIST_CONFIG.baseB[1];
      }
    } else if (actB === "TAG" && botB.energy >= FLAGHEIST_CONFIG.costs.TAG) {
      botB.energy -= FLAGHEIST_CONFIG.costs.TAG;
      if (dist <= 2) {
        tagEvent = { by: "B", x: botA.x, y: botA.y };
        botA.carryingFlag = false;
        botA.x = FLAGHEIST_CONFIG.baseA[0];
        botA.y = FLAGHEIST_CONFIG.baseA[1];
      }
    }

    // Pick up enemy flag
    if (
      !botA.carryingFlag &&
      botA.x === FLAGHEIST_CONFIG.baseB[0] &&
      botA.y === FLAGHEIST_CONFIG.baseB[1]
    ) {
      botA.carryingFlag = true;
    }
    if (
      !botB.carryingFlag &&
      botB.x === FLAGHEIST_CONFIG.baseA[0] &&
      botB.y === FLAGHEIST_CONFIG.baseA[1]
    ) {
      botB.carryingFlag = true;
    }

    // Score capture at home base
    if (
      botA.carryingFlag &&
      botA.x === FLAGHEIST_CONFIG.baseA[0] &&
      botA.y === FLAGHEIST_CONFIG.baseA[1]
    ) {
      capturesA++;
      botA.carryingFlag = false;
    }
    if (
      botB.carryingFlag &&
      botB.x === FLAGHEIST_CONFIG.baseB[0] &&
      botB.y === FLAGHEIST_CONFIG.baseB[1]
    ) {
      capturesB++;
      botB.carryingFlag = false;
    }

    frames.push({
      tick,
      botA: { ...botA },
      botB: { ...botB },
      flagA: botB.carryingFlag ? [botB.x, botB.y] : [...FLAGHEIST_CONFIG.baseA],
      flagB: botA.carryingFlag ? [botA.x, botA.y] : [...FLAGHEIST_CONFIG.baseB],
      capturesA,
      capturesB,
      actionA: actA,
      actionB: actB,
      tagEvent,
    });

    if (
      capturesA >= FLAGHEIST_CONFIG.capturesToWin ||
      capturesB >= FLAGHEIST_CONFIG.capturesToWin
    ) {
      break;
    }
  }

  const winner: "A" | "B" | "DRAW" =
    capturesA > capturesB ? "A" : capturesB > capturesA ? "B" : "DRAW";

  return {
    seed: opts.seed,
    winner,
    capturesA,
    capturesB,
    walls,
    frames,
  };
}

// Built-in deterministic FlagHeist AI sparring opponents
function moveTowardTarget(
  state: FlagHeistBotState,
  tx: number,
  ty: number,
  allowDash: boolean,
): FlagHeistAction {
  const { self, walls, gridSize } = state;
  const wallSet = new Set(walls.map(([x, y]) => `${x},${y}`));
  const isFree = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < gridSize && y < gridSize && !wallSet.has(`${x},${y}`);

  const dirs: Array<{ move: FlagHeistAction; dash: FlagHeistAction; dx: number; dy: number }> = [
    { move: "MOVE_N", dash: "DASH_N", dx: 0, dy: -1 },
    { move: "MOVE_S", dash: "DASH_S", dx: 0, dy: 1 },
    { move: "MOVE_E", dash: "DASH_E", dx: 1, dy: 0 },
    { move: "MOVE_W", dash: "DASH_W", dx: -1, dy: 0 },
  ];

  const valid = dirs.filter((d) => isFree(self.x + d.dx, self.y + d.dy));
  if (valid.length === 0) return "WAIT";

  valid.sort(
    (a, b) =>
      Math.abs(self.x + a.dx - tx) +
      Math.abs(self.y + a.dy - ty) -
      (Math.abs(self.x + b.dx - tx) + Math.abs(self.y + b.dy - ty)),
  );
  const best = valid[0]!;
  if (
    allowDash &&
    self.energy >= 2 &&
    isFree(self.x + best.dx * 2, self.y + best.dy * 2)
  ) {
    return best.dash;
  }
  return best.move;
}

export const flagRunnerBot: FlagHeistController = (state) => {
  const [tx, ty] = state.self.carryingFlag ? state.myBase : state.enemyFlagPos;
  return { action: moveTowardTarget(state, tx, ty, false) };
};

export const flagInterceptorBot: FlagHeistController = (state) => {
  const { self, opponent } = state;
  const distOpp = Math.abs(opponent.x - self.x) + Math.abs(opponent.y - self.y);
  if (opponent.carryingFlag && distOpp <= 2 && self.energy >= 2) {
    return { action: "TAG" };
  }
  if (opponent.carryingFlag && !self.carryingFlag) {
    return { action: moveTowardTarget(state, opponent.x, opponent.y, true) };
  }
  const [tx, ty] = self.carryingFlag ? state.myBase : state.enemyFlagPos;
  return { action: moveTowardTarget(state, tx, ty, true) };
};

export type FlagHeistOpponentId = "runner" | "interceptor";

export function getFlagHeistOpponent(id: FlagHeistOpponentId): {
  name: string;
  rating: number;
  controller: FlagHeistController;
} {
  if (id === "interceptor") {
    return {
      name: "Flag Interceptor (Tier 2)",
      rating: 1340,
      controller: flagInterceptorBot,
    };
  }
  return {
    name: "Flag Runner (Tier 1)",
    rating: 1120,
    controller: flagRunnerBot,
  };
}
