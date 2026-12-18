import type { WebSocket } from "ws";
import {
  validateUnlockDoorProgram,
  type DoorValidationResult,
} from "@codearena/sandbox-runner";
import {
  LAB_WORLD,
  isNearTerminal,
  resolveAuthoritativeMovement,
} from "./world";

export interface LabPlayerState {
  userId: string;
  handle: string;
  color: string;
  x: number;
  y: number;
  inputX: number;
  inputY: number;
  ready: boolean;
  connected: boolean;
  isHost: boolean;
}

export interface LabWorldEvent {
  id: string;
  type: "SYSTEM" | "PROGRAM_UNLOCK" | "PLAYER_JOIN" | "PLAYER_LEAVE";
  message: string;
  actorHandle?: string;
  timestamp: string;
}

export interface LabRoomSnapshot {
  roomCode: string;
  phase: "LOBBY" | "PLAYING";
  tick: number;
  door: {
    locked: boolean;
    unlockedBy: string | null;
    unlockedAt: string | null;
  };
  players: Array<{
    userId: string;
    handle: string;
    color: string;
    x: number;
    y: number;
    ready: boolean;
    connected: boolean;
    isHost: boolean;
    nearTerminal: boolean;
  }>;
  events: LabWorldEvent[];
}

interface InternalRoom {
  roomCode: string;
  phase: "LOBBY" | "PLAYING";
  tick: number;
  doorLocked: boolean;
  doorUnlockedBy: string | null;
  doorUnlockedAt: string | null;
  players: Map<string, LabPlayerState>;
  sockets: Map<string, WebSocket>;
  disconnectTimers: Map<string, ReturnType<typeof setTimeout>>;
  events: LabWorldEvent[];
  createdAt: number;
}

const PLAYER_COLORS = ["#F97316", "#2563EB", "#10B981", "#8B5CF6", "#E11D48"];

function generateLabCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `LAB-${code}`;
}

export class LabRoomManager {
  private rooms = new Map<string, InternalRoom>();
  private tickInterval: ReturnType<typeof setInterval>;
  private readonly disconnectGraceMs: number;

  constructor(opts?: { tickRateMs?: number; disconnectGraceMs?: number }) {
    const tickRateMs = opts?.tickRateMs ?? 50; // 20Hz authoritative tick
    this.disconnectGraceMs = opts?.disconnectGraceMs ?? 25_000;
    this.tickInterval = setInterval(() => this.stepAll(tickRateMs / 1000), tickRateMs);
  }

  dispose() {
    clearInterval(this.tickInterval);
    for (const room of this.rooms.values()) {
      for (const timer of room.disconnectTimers.values()) clearTimeout(timer);
      for (const ws of room.sockets.values()) ws.close();
    }
    this.rooms.clear();
  }

  private pushEvent(
    room: InternalRoom,
    type: LabWorldEvent["type"],
    message: string,
    actorHandle?: string,
  ) {
    room.events.push({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type,
      message,
      actorHandle,
      timestamp: new Date().toISOString(),
    });
    if (room.events.length > 25) {
      room.events = room.events.slice(-25);
    }
  }

  getSnapshot(room: InternalRoom): LabRoomSnapshot {
    return {
      roomCode: room.roomCode,
      phase: room.phase,
      tick: room.tick,
      door: {
        locked: room.doorLocked,
        unlockedBy: room.doorUnlockedBy,
        unlockedAt: room.doorUnlockedAt,
      },
      players: Array.from(room.players.values()).map((p) => ({
        userId: p.userId,
        handle: p.handle,
        color: p.color,
        x: p.x,
        y: p.y,
        ready: p.ready,
        connected: p.connected,
        isHost: p.isHost,
        nearTerminal: isNearTerminal(p.x, p.y),
      })),
      events: room.events,
    };
  }

  private broadcast(room: InternalRoom, payload: Record<string, unknown>) {
    const raw = JSON.stringify(payload);
    for (const ws of room.sockets.values()) {
      if (ws.readyState === ws.OPEN) {
        ws.send(raw);
      }
    }
  }

  private broadcastState(room: InternalRoom) {
    this.broadcast(room, {
      type: "STATE",
      snapshot: this.getSnapshot(room),
    });
  }

  createRoom(
    user: { userId: string; handle: string },
    ws: WebSocket,
  ): LabRoomSnapshot {
    let roomCode = generateLabCode();
    while (this.rooms.has(roomCode)) roomCode = generateLabCode();

    const spawn = LAB_WORLD.spawnPoints[0]!;
    const player: LabPlayerState = {
      userId: user.userId,
      handle: user.handle,
      color: PLAYER_COLORS[0]!,
      x: spawn.x,
      y: spawn.y,
      inputX: 0,
      inputY: 0,
      ready: true,
      connected: true,
      isHost: true,
    };

    const room: InternalRoom = {
      roomCode,
      phase: "LOBBY",
      tick: 0,
      doorLocked: true,
      doorUnlockedBy: null,
      doorUnlockedAt: null,
      players: new Map([[user.userId, player]]),
      sockets: new Map([[user.userId, ws]]),
      disconnectTimers: new Map(),
      events: [],
      createdAt: Date.now(),
    };

    this.pushEvent(room, "PLAYER_JOIN", `@${user.handle} created room ${roomCode}.`, user.handle);
    this.rooms.set(roomCode, room);
    this.broadcastState(room);
    return this.getSnapshot(room);
  }

  joinRoom(
    rawCode: string,
    user: { userId: string; handle: string },
    ws: WebSocket,
  ): { ok: true; snapshot: LabRoomSnapshot } | { ok: false; error: string } {
    const norm = rawCode.trim().toUpperCase();
    const roomCode = norm.startsWith("LAB-") ? norm : `LAB-${norm}`;
    const room = this.rooms.get(roomCode);
    if (!room) {
      return { ok: false, error: `Room ${roomCode} was not found.` };
    }

    // Reconnection path (preserves exact position, role & ready state)
    const existing = room.players.get(user.userId);
    if (existing) {
      const pendingTimer = room.disconnectTimers.get(user.userId);
      if (pendingTimer) {
        clearTimeout(pendingTimer);
        room.disconnectTimers.delete(user.userId);
      }
      existing.connected = true;
      existing.inputX = 0;
      existing.inputY = 0;
      room.sockets.set(user.userId, ws);
      this.pushEvent(room, "SYSTEM", `@${user.handle} reconnected.`, user.handle);
      this.broadcastState(room);
      return { ok: true, snapshot: this.getSnapshot(room) };
    }

    if (room.players.size >= 6) {
      return { ok: false, error: "Room is full (max 6 players)." };
    }

    const idx = room.players.size;
    const spawn = LAB_WORLD.spawnPoints[idx % LAB_WORLD.spawnPoints.length]!;
    const player: LabPlayerState = {
      userId: user.userId,
      handle: user.handle,
      color: PLAYER_COLORS[idx % PLAYER_COLORS.length]!,
      x: spawn.x,
      y: spawn.y,
      inputX: 0,
      inputY: 0,
      ready: false,
      connected: true,
      isHost: false,
    };

    room.players.set(user.userId, player);
    room.sockets.set(user.userId, ws);
    this.pushEvent(room, "PLAYER_JOIN", `@${user.handle} joined the room.`, user.handle);
    this.broadcastState(room);
    return { ok: true, snapshot: this.getSnapshot(room) };
  }

  setReady(roomCode: string, userId: string, ready: boolean) {
    const room = this.rooms.get(roomCode);
    const player = room?.players.get(userId);
    if (!room || !player || room.phase !== "LOBBY") return;
    player.ready = Boolean(ready);
    this.broadcastState(room);
  }

  startGame(
    roomCode: string,
    userId: string,
  ): { ok: true } | { ok: false; error: string } {
    const room = this.rooms.get(roomCode);
    const player = room?.players.get(userId);
    if (!room || !player) return { ok: false, error: "Room not found." };
    if (!player.isHost) {
      return { ok: false, error: "Only the room host can start the game." };
    }
    if (room.phase === "PLAYING") return { ok: true };

    room.phase = "PLAYING";
    this.pushEvent(
      room,
      "SYSTEM",
      `Experiment started! Approach the Control Bay terminal and press [E] to reprogram the locked door.`,
    );
    this.broadcastState(room);
    return { ok: true };
  }

  setInput(roomCode: string, userId: string, dx: number, dy: number) {
    const room = this.rooms.get(roomCode);
    const player = room?.players.get(userId);
    if (!room || !player || room.phase !== "PLAYING" || !player.connected) return;
    player.inputX = Math.max(-1, Math.min(1, Number(dx) || 0));
    player.inputY = Math.max(-1, Math.min(1, Number(dy) || 0));
  }

  submitDoorProgram(
    roomCode: string,
    userId: string,
    sourceCode: string,
  ): {
    ok: boolean;
    alreadyUnlocked?: boolean;
    validation?: DoorValidationResult;
    error?: string;
  } {
    const room = this.rooms.get(roomCode);
    const player = room?.players.get(userId);
    if (!room || !player) {
      return { ok: false, error: "Room or player not found." };
    }
    if (room.phase !== "PLAYING") {
      return { ok: false, error: "Game has not started yet." };
    }
    if (!isNearTerminal(player.x, player.y)) {
      return {
        ok: false,
        error: "You must stand near the Control Bay terminal to reprogram the door.",
      };
    }

    // Idempotent guard: duplicate submissions after unlock produce no duplicate effects
    if (!room.doorLocked) {
      return {
        ok: true,
        alreadyUnlocked: true,
        validation: {
          passed: true,
          diagnostic: "Door is already unlocked.",
          testResults: [],
        },
      };
    }

    const validation = validateUnlockDoorProgram(sourceCode);
    if (!validation.passed) {
      return { ok: false, validation };
    }

    // Authoritative state mutation!
    room.doorLocked = false;
    room.doorUnlockedBy = player.handle;
    room.doorUnlockedAt = new Date().toISOString();
    this.pushEvent(
      room,
      "PROGRAM_UNLOCK",
      `@${player.handle} reprogrammed unlock_door(power) — corridor door unlocked!`,
      player.handle,
    );
    this.broadcastState(room);

    return { ok: true, alreadyUnlocked: false, validation };
  }

  handleDisconnect(roomCode: string, userId: string, ws: WebSocket) {
    const room = this.rooms.get(roomCode);
    if (!room) return;
    // Ignore stale socket close if player already reconnected with a newer socket
    if (room.sockets.get(userId) !== ws) return;

    const player = room.players.get(userId);
    if (!player) return;

    player.connected = false;
    player.inputX = 0;
    player.inputY = 0;
    room.sockets.delete(userId);
    this.pushEvent(
      room,
      "PLAYER_LEAVE",
      `@${player.handle} disconnected (25s reconnect window).`,
      player.handle,
    );
    this.broadcastState(room);

    const timer = setTimeout(() => {
      const r = this.rooms.get(roomCode);
      if (!r) return;
      const p = r.players.get(userId);
      if (p && !p.connected) {
        r.players.delete(userId);
        r.disconnectTimers.delete(userId);
        if (r.players.size === 0) {
          this.rooms.delete(roomCode);
        } else {
          // Promote host if host expired
          if (p.isHost) {
            const nextHost = r.players.values().next().value;
            if (nextHost) nextHost.isHost = true;
          }
          this.broadcastState(r);
        }
      }
    }, this.disconnectGraceMs);

    room.disconnectTimers.set(userId, timer);
  }

  private stepAll(dtSec: number) {
    for (const room of this.rooms.values()) {
      if (room.phase !== "PLAYING") continue;
      let moved = false;
      for (const player of room.players.values()) {
        if (!player.connected) continue;
        if (player.inputX === 0 && player.inputY === 0) continue;
        const next = resolveAuthoritativeMovement(
          player.x,
          player.y,
          player.inputX,
          player.inputY,
          dtSec,
          room.doorLocked,
        );
        if (next.x !== player.x || next.y !== player.y) {
          player.x = next.x;
          player.y = next.y;
          moved = true;
        }
      }
      if (moved) {
        room.tick++;
        this.broadcastState(room);
      }
    }
  }

  getRoomCount(): number {
    return this.rooms.size;
  }
}
