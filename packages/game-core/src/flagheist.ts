export const FLAGHEIST_CONFIG = {
  slug: "flagheist",
  name: "FlagHeist",
  gridSize: 15,
  maxTicks: 150,
  capturesToWin: 3,
  tickTimeoutMs: 100,
  maxEnergy: 4,
  baseA: [1, 7] as [number, number],
  baseB: [13, 7] as [number, number],
  costs: {
    MOVE: 0,
    DASH: 2,
    TAG: 2,
    WAIT: 0,
  },
} as const;

export type FlagHeistAction =
  | "MOVE_N"
  | "MOVE_S"
  | "MOVE_E"
  | "MOVE_W"
  | "DASH_N"
  | "DASH_S"
  | "DASH_E"
  | "DASH_W"
  | "TAG"
  | "WAIT";

export interface FlagHeistBotEntity {
  id: "A" | "B";
  x: number;
  y: number;
  energy: number;
  carryingFlag: boolean;
}

export interface FlagHeistBotState {
  tick: number;
  maxTicks: number;
  gridSize: number;
  self: FlagHeistBotEntity;
  opponent: FlagHeistBotEntity;
  myBase: [number, number];
  enemyBase: [number, number];
  myFlagPos: [number, number];
  enemyFlagPos: [number, number];
  walls: Array<[number, number]>;
  capturesA: number;
  capturesB: number;
}

export interface FlagHeistFrame {
  tick: number;
  botA: FlagHeistBotEntity;
  botB: FlagHeistBotEntity;
  flagA: [number, number];
  flagB: [number, number];
  capturesA: number;
  capturesB: number;
  actionA: FlagHeistAction;
  actionB: FlagHeistAction;
  tagEvent: { by: "A" | "B"; x: number; y: number } | null;
}

export interface FlagHeistMatchResult {
  seed: number;
  winner: "A" | "B" | "DRAW";
  capturesA: number;
  capturesB: number;
  walls: Array<[number, number]>;
  frames: FlagHeistFrame[];
}

export const FLAGHEIST_STARTER_JS = `function decide(state) {
  const { self, myBase, enemyFlagPos, opponent, walls } = state;
  const distOpp = Math.abs(opponent.x - self.x) + Math.abs(opponent.y - self.y);
  if (opponent.carryingFlag && distOpp <= 2 && self.energy >= 2) {
    return "TAG";
  }
  const [tx, ty] = self.carryingFlag ? myBase : enemyFlagPos;
  const wallSet = new Set(walls.map(([x, y]) => x + "," + y));
  const moves = [
    ["MOVE_N", 0, -1],
    ["MOVE_S", 0, 1],
    ["MOVE_E", 1, 0],
    ["MOVE_W", -1, 0],
  ].filter(([, dx, dy]) => {
    const nx = self.x + dx;
    const ny = self.y + dy;
    return nx >= 0 && ny >= 0 && nx < state.gridSize && ny < state.gridSize && !wallSet.has(nx + "," + ny);
  });
  if (moves.length === 0) return "WAIT";
  moves.sort((a, b) =>
    (Math.abs(self.x + a[1] - tx) + Math.abs(self.y + a[2] - ty)) -
    (Math.abs(self.x + b[1] - tx) + Math.abs(self.y + b[2] - ty))
  );
  return moves[0][0];
}`;

export const FLAGHEIST_STARTER_PYTHON = `def decide(state: dict) -> str:
    me = state["self"]
    opp = state["opponent"]
    if opp["carryingFlag"] and abs(opp["x"] - me["x"]) + abs(opp["y"] - me["y"]) <= 2 and me["energy"] >= 2:
        return "TAG"
    tx, ty = state["myBase"] if me["carryingFlag"] else state["enemyFlagPos"]
    if tx > me["x"]: return "MOVE_E"
    if tx < me["x"]: return "MOVE_W"
    if ty > me["y"]: return "MOVE_S"
    if ty < me["y"]: return "MOVE_N"
    return "WAIT"`;
