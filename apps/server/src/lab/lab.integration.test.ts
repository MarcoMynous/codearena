import { describe, it, expect, beforeAll, afterAll } from "vitest";
import WebSocket from "ws";
import type { AddressInfo } from "node:net";
import { createCodeArenaServer } from "../index";
import { signGameTicket } from "./auth-ticket";
import type { LabRoomSnapshot } from "./room-manager";

const TEST_SECRET = "test-phase-4a1-hmac-secret";

function connectClient(url: string): Promise<{
  ws: WebSocket;
  messages: Array<Record<string, unknown>>;
  waitFor: (
    predicate: (msg: Record<string, unknown>) => boolean,
    timeoutMs?: number,
  ) => Promise<Record<string, unknown>>;
}> {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(url);
    const messages: Array<Record<string, unknown>> = [];
    const waiters: Array<{
      predicate: (msg: Record<string, unknown>) => boolean;
      resolve: (msg: Record<string, unknown>) => void;
    }> = [];

    ws.on("message", (raw) => {
      const parsed = JSON.parse(String(raw)) as Record<string, unknown>;
      messages.push(parsed);
      for (let i = waiters.length - 1; i >= 0; i--) {
        if (waiters[i]!.predicate(parsed)) {
          const [w] = waiters.splice(i, 1);
          w!.resolve(parsed);
        }
      }
    });

    const waitFor = (
      predicate: (msg: Record<string, unknown>) => boolean,
      timeoutMs = 4000,
    ) =>
      new Promise<Record<string, unknown>>((res, rej) => {
        const already = messages.find(predicate);
        if (already) return res(already);
        const timer = setTimeout(
          () => rej(new Error("Timed out waiting for WS message")),
          timeoutMs,
        );
        waiters.push({
          predicate,
          resolve: (m) => {
            clearTimeout(timer);
            res(m);
          },
        });
      });

    ws.once("open", () => resolve({ ws, messages, waitFor }));
    ws.once("error", reject);
  });
}

describe("Phase 4A.1 Real-Time Programmable Multiplayer Lab (2 Independent Clients)", () => {
  let srv: ReturnType<typeof createCodeArenaServer>;
  let wsBase: string;

  beforeAll(async () => {
    srv = createCodeArenaServer({
      port: 0,
      ticketSecret: TEST_SECRET,
      disconnectGraceMs: 5000,
    });
    await new Promise((r) => setTimeout(r, 150));
    const addr = srv.server.address() as AddressInfo;
    wsBase = `ws://127.0.0.1:${addr.port}/ws/lab`;
  });

  afterAll(async () => {
    await srv.close();
  });

  it("rejects unauthorized clients with tampered or missing tickets", async () => {
    await expect(connectClient(`${wsBase}?ticket=forged.token`)).rejects.toThrow();
    await expect(connectClient(wsBase)).rejects.toThrow();
  });

  it("runs the full 2-player shared world, locked-door collision, programmable unlock, idempotency & reconnect flow", async () => {
    const ticketAlice = signGameTicket("u_alice", "alice_dev", 3600, TEST_SECRET);
    const ticketBob = signGameTicket("u_bob", "bob_eng", 3600, TEST_SECRET);

    const alice = await connectClient(`${wsBase}?ticket=${ticketAlice}`);
    const bob = await connectClient(`${wsBase}?ticket=${ticketBob}`);

    // 1. Alice creates room & Bob joins
    alice.ws.send(JSON.stringify({ type: "CREATE_ROOM" }));
    const created = await alice.waitFor((m) => m.type === "ROOM_CREATED");
    const roomCode = (created.snapshot as LabRoomSnapshot).roomCode;
    expect(roomCode).toMatch(/^LAB-/);

    bob.ws.send(JSON.stringify({ type: "JOIN_ROOM", roomCode }));
    await bob.waitFor((m) => m.type === "ROOM_JOINED");

    // Both clients see 2 players in lobby
    const bothInLobby = await alice.waitFor(
      (m) =>
        m.type === "STATE" &&
        (m.snapshot as LabRoomSnapshot).players.length === 2,
    );
    expect((bothInLobby.snapshot as LabRoomSnapshot).players.map((p) => p.handle)).toEqual([
      "alice_dev",
      "bob_eng",
    ]);

    // Non-host Bob cannot start the game
    bob.ws.send(JSON.stringify({ type: "START_GAME" }));
    const bobStartErr = await bob.waitFor((m) => m.type === "ERROR");
    expect(String(bobStartErr.error)).toContain("Only the room host");

    // Host Alice starts the game
    alice.ws.send(JSON.stringify({ type: "START_GAME" }));
    await bob.waitFor(
      (m) =>
        m.type === "STATE" &&
        (m.snapshot as LabRoomSnapshot).phase === "PLAYING",
    );

    // 2. Bob tries to submit program while far from terminal -> rejected!
    bob.ws.send(
      JSON.stringify({
        type: "SUBMIT_PROGRAM",
        code: "def unlock_door(power):\n    return power >= 50",
      }),
    );
    const outOfRange = await bob.waitFor((m) => m.type === "PROGRAM_RESULT");
    expect(outOfRange.ok).toBe(false);
    expect(String(outOfRange.error)).toContain("stand near the Control Bay terminal");

    // 3. Alice walks right into the locked door -> collision blocks x < 390
    alice.ws.send(JSON.stringify({ type: "INPUT", dx: 1, dy: 0 }));
    await new Promise((r) => setTimeout(r, 1500));
    alice.ws.send(JSON.stringify({ type: "INPUT", dx: 0, dy: 0 }));

    // Bob observed Alice moving right AND blocked by locked door
    const latestOnBob = [...bob.messages]
      .reverse()
      .find((m) => m.type === "STATE")!.snapshot as LabRoomSnapshot;
    const alicePosAtDoor = latestOnBob.players.find((p) => p.handle === "alice_dev")!;
    expect(alicePosAtDoor.x).toBeGreaterThan(250);
    expect(alicePosAtDoor.x).toBeLessThan(390); // Blocked by locked door!

    // 4. Alice walks up-left to the Control Bay terminal (300, 132)
    alice.ws.send(JSON.stringify({ type: "INPUT", dx: -1, dy: 0 }));
    await new Promise((r) => setTimeout(r, 400));
    alice.ws.send(JSON.stringify({ type: "INPUT", dx: 0, dy: -1 }));
    await new Promise((r) => setTimeout(r, 700));
    alice.ws.send(JSON.stringify({ type: "INPUT", dx: 0, dy: 0 }));

    // Verify Alice is now near terminal
    await alice.waitFor(
      (m) =>
        m.type === "STATE" &&
        (m.snapshot as LabRoomSnapshot).players.some(
          (p) => p.handle === "alice_dev" && p.nearTerminal,
        ),
    );

    // 5. Alice submits INCORRECT program (power >= 100) -> door stays locked
    alice.ws.send(
      JSON.stringify({
        type: "SUBMIT_PROGRAM",
        code: "def unlock_door(power):\n    return power >= 100",
      }),
    );
    const badRes = await alice.waitFor((m) => m.type === "PROGRAM_RESULT");
    expect(badRes.ok).toBe(false);

    // 6. Alice submits VALID program (power >= 50) -> door unlocks for BOTH clients!
    alice.messages.length = 0;
    alice.ws.send(
      JSON.stringify({
        type: "SUBMIT_PROGRAM",
        code: "def unlock_door(power):\n    return power >= 50",
      }),
    );
    const goodRes = await alice.waitFor((m) => m.type === "PROGRAM_RESULT");
    expect(goodRes.ok).toBe(true);
    expect(goodRes.alreadyUnlocked).toBe(false);

    const unlockedOnBob = await bob.waitFor(
      (m) =>
        m.type === "STATE" &&
        (m.snapshot as LabRoomSnapshot).door.locked === false,
    );
    expect((unlockedOnBob.snapshot as LabRoomSnapshot).door.unlockedBy).toBe("alice_dev");

    // 7. Duplicate submission is idempotent (no duplicate PROGRAM_UNLOCK events)
    alice.messages.length = 0;
    alice.ws.send(
      JSON.stringify({
        type: "SUBMIT_PROGRAM",
        code: "def unlock_door(power):\n    return power >= 50",
      }),
    );
    const dupRes = await alice.waitFor((m) => m.type === "PROGRAM_RESULT");
    expect(dupRes.ok).toBe(true);
    expect(dupRes.alreadyUnlocked).toBe(true);
    const latestSnap = [...bob.messages]
      .reverse()
      .find((m) => m.type === "STATE")!.snapshot as LabRoomSnapshot;
    const unlockEvents = latestSnap.events.filter((e) => e.type === "PROGRAM_UNLOCK");
    expect(unlockEvents.length).toBe(1);

    // 8. Bob walks straight through the now-unlocked corridor into Room B (x > 460)!
    bob.ws.send(JSON.stringify({ type: "INPUT", dx: 1, dy: 0 }));
    const bobInRoomB = await alice.waitFor(
      (m) =>
        m.type === "STATE" &&
        (m.snapshot as LabRoomSnapshot).players.some(
          (p) => p.handle === "bob_eng" && p.x > 465,
        ),
      4500,
    );
    const bobPosBeforeDc = (bobInRoomB.snapshot as LabRoomSnapshot).players.find(
      (p) => p.handle === "bob_eng",
    )!;
    bob.ws.send(JSON.stringify({ type: "INPUT", dx: 0, dy: 0 }));
    expect(bobPosBeforeDc.x).toBeGreaterThan(465);

    // 9. Bob disconnects -> Alice sees connected: false -> Bob reconnects preserving position!
    bob.ws.close();
    await alice.waitFor(
      (m) =>
        m.type === "STATE" &&
        (m.snapshot as LabRoomSnapshot).players.some(
          (p) => p.handle === "bob_eng" && p.connected === false,
        ),
    );

    const bobReconnected = await connectClient(`${wsBase}?ticket=${ticketBob}`);
    bobReconnected.ws.send(JSON.stringify({ type: "JOIN_ROOM", roomCode }));
    const rejoined = await bobReconnected.waitFor((m) => m.type === "ROOM_JOINED");
    const restoredBob = (rejoined.snapshot as LabRoomSnapshot).players.find(
      (p) => p.handle === "bob_eng",
    )!;
    expect(restoredBob.connected).toBe(true);
    expect(restoredBob.x).toBeGreaterThan(465);

    alice.ws.close();
    bobReconnected.ws.close();
  }, 15_000);
});
