export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const LAB_WORLD = {
  width: 800,
  height: 480,
  playerRadius: 14,
  playerSpeed: 195, // px/sec
  terminal: {
    x: 300,
    y: 132,
    interactRadius: 82,
  },
  door: {
    x: 390,
    y: 185,
    w: 22,
    h: 110,
  } as Rect,
  /** Walkable regions: Room A (Control Bay), Corridor, Room B (Reactor Vault) */
  walkableZones: [
    { x: 40, y: 60, w: 300, h: 360 }, // Room A
    { x: 340, y: 185, w: 120, h: 110 }, // Corridor
    { x: 460, y: 60, w: 300, h: 360 }, // Room B
  ] as Rect[],
  spawnPoints: [
    { x: 140, y: 210 },
    { x: 140, y: 270 },
    { x: 205, y: 210 },
    { x: 205, y: 270 },
  ],
  starterProgram: `def unlock_door(power):\n    return power >= 100`,
} as const;

function circleIntersectsRect(
  cx: number,
  cy: number,
  r: number,
  rect: Rect,
): boolean {
  const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
  const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy < r * r;
}

function pointInsideAnyWalkable(x: number, y: number): boolean {
  return LAB_WORLD.walkableZones.some(
    (z) => x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h,
  );
}

/**
 * Checks whether a player circle at (cx, cy) fits completely inside the
 * union of walkable rooms/corridor and does NOT collide with a locked door.
 */
export function isPositionValid(
  cx: number,
  cy: number,
  doorLocked: boolean,
): boolean {
  const r = LAB_WORLD.playerRadius;
  // Check 8 perimeter points of the player circle to guarantee it stays inside rooms/corridor
  const sampleOffsets: Array<[number, number]> = [
    [0, 0],
    [r, 0],
    [-r, 0],
    [0, r],
    [0, -r],
    [r * 0.72, r * 0.72],
    [-r * 0.72, r * 0.72],
    [r * 0.72, -r * 0.72],
    [-r * 0.72, -r * 0.72],
  ];
  for (const [ox, oy] of sampleOffsets) {
    if (!pointInsideAnyWalkable(cx + ox, cy + oy)) {
      return false;
    }
  }
  if (doorLocked && circleIntersectsRect(cx, cy, r, LAB_WORLD.door)) {
    return false;
  }
  return true;
}

export function resolveAuthoritativeMovement(
  x: number,
  y: number,
  dx: number,
  dy: number,
  dtSec: number,
  doorLocked: boolean,
): { x: number; y: number } {
  const len = Math.hypot(dx, dy);
  if (len === 0) return { x, y };

  const nx = (dx / len) * LAB_WORLD.playerSpeed * dtSec;
  const ny = (dy / len) * LAB_WORLD.playerSpeed * dtSec;

  let nextX = x;
  let nextY = y;

  // Axis-separated sliding collision
  if (isPositionValid(nextX + nx, nextY, doorLocked)) {
    nextX += nx;
  }
  if (isPositionValid(nextX, nextY + ny, doorLocked)) {
    nextY += ny;
  }

  return {
    x: Math.round(nextX * 10) / 10,
    y: Math.round(nextY * 10) / 10,
  };
}

export function isNearTerminal(x: number, y: number): boolean {
  const dist = Math.hypot(
    x - LAB_WORLD.terminal.x,
    y - LAB_WORLD.terminal.y,
  );
  return dist <= LAB_WORLD.terminal.interactRadius;
}
