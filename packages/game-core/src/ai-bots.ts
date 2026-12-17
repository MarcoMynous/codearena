import type { BotController, GridPulseBotState } from "./engine";
import type { GridPulseAction } from "./gridpulse";

export type BuiltInOpponentId = "wanderer" | "greedy" | "tactical";

const MOVES: Array<{ action: GridPulseAction; dx: number; dy: number }> = [
  { action: "MOVE_N", dx: 0, dy: -1 },
  { action: "MOVE_E", dx: 1, dy: 0 },
  { action: "MOVE_S", dx: 0, dy: 1 },
  { action: "MOVE_W", dx: -1, dy: 0 },
];

function isBlocked(state: GridPulseBotState, x: number, y: number): boolean {
  if (x < 0 || y < 0 || x >= state.gridSize || y >= state.gridSize) return true;
  return state.walls.some(([wx, wy]) => wx === x && wy === y);
}

function stepToward(
  state: GridPulseBotState,
  tx: number,
  ty: number,
): GridPulseAction {
  const { x, y } = state.self;
  const candidates = MOVES.filter((m) => !isBlocked(state, x + m.dx, y + m.dy));
  if (candidates.length === 0) return "WAIT";

  candidates.sort((a, b) => {
    const da = Math.abs(x + a.dx - tx) + Math.abs(y + a.dy - ty);
    const db = Math.abs(x + b.dx - tx) + Math.abs(y + b.dy - ty);
    return da - db;
  });
  return candidates[0]!.action;
}

/** Tier 1: Safe wall-avoiding explorer preferring unclaimed tiles */
export const wandererBot: BotController = (state) => {
  const { x, y, id } = state.self;
  const valid = MOVES.filter((m) => !isBlocked(state, x + m.dx, y + m.dy));
  if (valid.length === 0) return { action: "WAIT", latencyMs: 0.2 };
  const unclaimed = valid.filter(
    (m) => state.territory[y + m.dy]?.[x + m.dx] !== id,
  );
  const pool = unclaimed.length > 0 ? unclaimed : valid;
  const pick = pool[(state.tick + x + y) % pool.length]!;
  return { action: pick.action, latencyMs: 0.3 };
};

/** Tier 2: Collects nearest Energy Orb and triggers PULSE at 3+ energy */
export const greedyCollectorBot: BotController = (state) => {
  const { self, orbs } = state;
  if (self.energy >= 3) {
    return { action: "PULSE", latencyMs: 0.4 };
  }
  if (orbs.length > 0) {
    const nearest = [...orbs].sort(
      (a, b) =>
        Math.abs(a[0] - self.x) +
        Math.abs(a[1] - self.y) -
        (Math.abs(b[0] - self.x) + Math.abs(b[1] - self.y)),
    )[0]!;
    return { action: stepToward(state, nearest[0], nearest[1]), latencyMs: 0.5 };
  }
  return wandererBot(state);
};

/** Tier 3: Contested-frontier PULSE + DASH orb interception */
export const tacticalHunterBot: BotController = (state) => {
  const { self, orbs, territory } = state;

  // Count how many 3x3 cells around self are NOT already owned by self
  let gainable = 0;
  for (let dx = -1; dx <= 1; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      const nx = self.x + dx;
      const ny = self.y + dy;
      if (!isBlocked(state, nx, ny) && territory[ny]?.[nx] !== self.id) {
        gainable++;
      }
    }
  }

  if (self.energy >= 3 && gainable >= 4) {
    return { action: "PULSE", latencyMs: 0.8 };
  }

  if (orbs.length > 0) {
    const nearest = [...orbs].sort(
      (a, b) =>
        Math.abs(a[0] - self.x) +
        Math.abs(a[1] - self.y) -
        (Math.abs(b[0] - self.x) + Math.abs(b[1] - self.y)),
    )[0]!;

    // DASH if aligned and 2 tiles away
    if (self.energy >= 2) {
      const dx = nearest[0] - self.x;
      const dy = nearest[1] - self.y;
      if (dx === 2 && dy === 0 && !isBlocked(state, self.x + 2, self.y))
        return { action: "DASH_E", latencyMs: 0.9 };
      if (dx === -2 && dy === 0 && !isBlocked(state, self.x - 2, self.y))
        return { action: "DASH_W", latencyMs: 0.9 };
      if (dy === 2 && dx === 0 && !isBlocked(state, self.x, self.y + 2))
        return { action: "DASH_S", latencyMs: 0.9 };
      if (dy === -2 && dx === 0 && !isBlocked(state, self.x, self.y - 2))
        return { action: "DASH_N", latencyMs: 0.9 };
    }

    return { action: stepToward(state, nearest[0], nearest[1]), latencyMs: 0.7 };
  }

  return wandererBot(state);
};

export function getBuiltInOpponent(id: BuiltInOpponentId): {
  name: string;
  controller: BotController;
} {
  switch (id) {
    case "wanderer":
      return { name: "Wanderer (Tier 1)", controller: wandererBot };
    case "greedy":
      return { name: "Greedy Collector (Tier 2)", controller: greedyCollectorBot };
    case "tactical":
      return { name: "Tactical Hunter (Tier 3)", controller: tacticalHunterBot };
  }
}
