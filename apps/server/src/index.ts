import { fileURLToPath } from "node:url";
import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { WebSocketServer, type WebSocket } from "ws";
import { REGIONAL_PRICING_CATALOG } from "@codearena/billing";
import { GRIDPULSE_CONFIG } from "@codearena/game-core";
import { verifyGameTicket, getTicketSecret } from "./lab/auth-ticket";
import { LabRoomManager } from "./lab/room-manager";

export function createCodeArenaServer(opts?: {
  port?: number;
  ticketSecret?: string;
  disconnectGraceMs?: number;
}) {
  const app = new Hono();
  const labManager = new LabRoomManager({
    disconnectGraceMs: opts?.disconnectGraceMs ?? 25_000,
  });
  const secret = opts?.ticketSecret ?? getTicketSecret();

  app.get("/health", (c) =>
    c.json({
      ok: true,
      service: "codearena-server",
      flagshipGame: GRIDPULSE_CONFIG.slug,
      activeLabRooms: labManager.getRoomCount(),
    }),
  );

  app.get("/api/billing/catalog", (c) =>
    c.json({
      regions: REGIONAL_PRICING_CATALOG,
    }),
  );

  const server = serve({
    fetch: app.fetch,
    port: opts?.port ?? Number(process.env.PORT || 4001),
  });

  const wss = new WebSocketServer({ noServer: true });

  server.on("upgrade", (req, socket, head) => {
    const url = new URL(req.url || "/", "http://localhost");
    if (url.pathname !== "/ws/lab") {
      socket.destroy();
      return;
    }

    const ticket = url.searchParams.get("ticket");
    const authUser = verifyGameTicket(ticket, secret);
    if (!authUser) {
      socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
      socket.destroy();
      return;
    }

    wss.handleUpgrade(req, socket, head, (ws: WebSocket) => {
      let currentRoomCode: string | null = null;

      ws.send(
        JSON.stringify({
          type: "AUTHENTICATED",
          userId: authUser.userId,
          handle: authUser.handle,
        }),
      );

      ws.on("message", (raw) => {
        let msg: Record<string, unknown>;
        try {
          msg = JSON.parse(String(raw)) as Record<string, unknown>;
        } catch {
          return;
        }

        const type = String(msg.type || "");
        if (type === "PING") {
          ws.send(JSON.stringify({ type: "PONG", ts: msg.ts }));
          return;
        }

        if (type === "CREATE_ROOM") {
          const snapshot = labManager.createRoom(authUser, ws);
          currentRoomCode = snapshot.roomCode;
          ws.send(JSON.stringify({ type: "ROOM_CREATED", snapshot }));
          return;
        }

        if (type === "JOIN_ROOM") {
          const code = String(msg.roomCode || "");
          const res = labManager.joinRoom(code, authUser, ws);
          if (!res.ok) {
            ws.send(JSON.stringify({ type: "ERROR", error: res.error }));
            return;
          }
          currentRoomCode = res.snapshot.roomCode;
          ws.send(JSON.stringify({ type: "ROOM_JOINED", snapshot: res.snapshot }));
          return;
        }

        if (!currentRoomCode) {
          ws.send(JSON.stringify({ type: "ERROR", error: "Join or create a room first." }));
          return;
        }

        if (type === "SET_READY") {
          labManager.setReady(currentRoomCode, authUser.userId, Boolean(msg.ready));
          return;
        }

        if (type === "START_GAME") {
          const res = labManager.startGame(currentRoomCode, authUser.userId);
          if (!res.ok) {
            ws.send(JSON.stringify({ type: "ERROR", error: res.error }));
          }
          return;
        }

        if (type === "INPUT") {
          labManager.setInput(
            currentRoomCode,
            authUser.userId,
            Number(msg.dx || 0),
            Number(msg.dy || 0),
          );
          return;
        }

        if (type === "SUBMIT_PROGRAM") {
          const res = labManager.submitDoorProgram(
            currentRoomCode,
            authUser.userId,
            String(msg.code || ""),
          );
          ws.send(
            JSON.stringify({
              type: "PROGRAM_RESULT",
              ...res,
            }),
          );
        }
      });

      ws.on("close", () => {
        if (currentRoomCode) {
          labManager.handleDisconnect(currentRoomCode, authUser.userId, ws);
        }
      });
    });
  });

  return {
    app,
    server,
    wss,
    labManager,
    close: () =>
      new Promise<void>((resolve) => {
        labManager.dispose();
        wss.close();
        server.close(() => resolve());
      }),
  };
}

// Start directly when executed as main entry point
const isMain =
  process.argv[1] &&
  fileURLToPath(import.meta.url) === process.argv[1];

if (isMain) {
  const port = Number(process.env.PORT || 4001);
  createCodeArenaServer({ port });
  console.log(`[codearena-server] Authoritative Lab WS listening on :${port}/ws/lab`);
}
