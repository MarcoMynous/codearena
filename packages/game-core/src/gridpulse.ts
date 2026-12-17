export const GRIDPULSE_CONFIG = {
  slug: "gridpulse",
  name: "GridPulse",
  gridSize: 15,
  maxTicks: 150,
  tickTimeoutMs: 100,
  maxEnergy: 6,
  costs: {
    MOVE: 0,
    DASH: 2,
    PULSE: 3,
    WAIT: 0,
  },
} as const;

export type GridPulseAction =
  | "MOVE_N"
  | "MOVE_S"
  | "MOVE_E"
  | "MOVE_W"
  | "DASH_N"
  | "DASH_S"
  | "DASH_E"
  | "DASH_W"
  | "PULSE"
  | "WAIT";
