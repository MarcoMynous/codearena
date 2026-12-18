# 07 — Phase 4A.1: Real-Time Programmable Multiplayer Architecture, Security & Deployment Report

> **Baseline Commit:** `4212c53` · **Prototype Scope:** Code Impostor — Multiplayer Lab (`/games` + `apps/server` `/ws/lab`)

---

## 1. Architecture Audit Findings

| Area | Audited State | Phase 4A.1 Decision |
| :--- | :--- | :--- |
| **Monorepo** | Turborepo + `pnpm@12.6.0` (`apps/web`, `apps/server`, 7 shared packages) | Reused existing `apps/server` (Hono) and `packages/sandbox-runner` cleanly with zero framework rewrite. |
| **Frontend Rendering** | Next.js 15 App Router + HTML5 Canvas 2D (`GridPulseReplayCanvas`, `FlagHeistCanvas`) | Built a lightweight 60 FPS interpolated **Canvas 2D** top-down renderer (`CodeImpostorLabCanvas.tsx`) instead of bundling Phaser 3 (~1.2MB gzipped) for this 2-room prototype. Phaser 3 remains an optional Phase 4A.2 upgrade when tilemaps, spritesheets, and lighting shaders are introduced. |
| **Realtime Networking** | Previously HTTP-only serverless routes on Vercel | Added an authoritative **20Hz `ws` WebSocket server** on `apps/server` (`/ws/lab`) with `LabRoomManager` decoupled cleanly from transport. Colyseus can wrap `LabRoomManager` in Phase 4A.2 when 10-player delta compression and matchmaking rooms are needed. |
| **Authentication** | Better Auth (Magic Link + Neon PostgreSQL) inside `apps/web` | Added `POST /api/games/ticket` minting short-lived **HMAC-SHA256** signed tickets (`userId`, `handle`, `exp`) verified by `apps/server` on WebSocket upgrade (`401 Unauthorized` on missing/tampered/expired tickets). Client-supplied handles/IDs are never trusted. |
| **Deployment** | `apps/web` auto-deploys to Vercel Serverless | **Vercel Serverless cannot host persistent stateful WebSocket rooms.** `apps/server/Dockerfile` packages the persistent Node.js WebSocket server for **Fly.io / Railway / Render**, connected to `apps/web` via `NEXT_PUBLIC_REALTIME_URL`. |

---

## 2. Security Review & Execution Isolation Findings

### Existing `node:vm` Risk Assessment
- Existing `GridPulse`, `FlagHeist`, and `Coding Duels` execution uses Node.js `node:vm` (`packages/sandbox-runner/src/index.ts`, `judge.ts`).
- **Security Finding:** As documented by the Node.js security team, **`node:vm` is NOT a security boundary** for arbitrary untrusted code (prototype-chain and host-object escape vectors exist). It must **not** be expanded to run arbitrary public third-party game scripts inside an authoritative game server.
- **Required Production Isolation Upgrade (Phase 5):** Move arbitrary user bot and duel execution off the web/game process into **Firecracker microVMs, gVisor, or isolated single-tenant worker containers** (e.g., Fly Machines / Modal / E2B / self-hosted `nsjail` + Firecracker) with hard CPU/RAM/network cgroup limits.

### Phase 4A.1 Mitigation — Zero-Eval Constrained AST Evaluator
- Implemented in `packages/sandbox-runner/src/safe-expression.ts` (`validateUnlockDoorProgram`).
- **Zero `eval`, zero `new Function`, zero `node:vm`.**
- Uses a custom recursive-descent tokenizer, AST parser, and evaluator with an explicit allow-list (`power`, numeric literals, `True`/`False`, arithmetic, comparisons, `and`/`or`/`not`, parentheses) plus strict length (`1,000` chars), token (`80`), and nesting limits.
- Evaluates against **10 boundary & general test cases** (`[-10, 0, 25, 49, 49.9, 50, 50.1, 75, 100, 250]`), rejecting off-by-one bugs (`power > 49`, `power > 50`), non-boolean returns, and all injection attempts (`__import__`, `eval`, `process`, multi-statement bodies).

---

## 3. Independent Multi-Client Testing Results

Verified automatically via `apps/server/src/lab/lab.integration.test.ts` (real Hono + `ws` server + two independent authenticated WebSocket clients `@alice_dev` and `@bob_eng`) and `packages/sandbox-runner/src/safe-expression.test.ts`:

- [x] Unauthorized clients (missing or forged HMAC tickets) rejected with HTTP `401`.
- [x] Both independent authenticated clients join the same `LAB-XXXX` room and see each other in the lobby.
- [x] Non-host cannot start the match; host starts `LOBBY -> PLAYING`.
- [x] Both players observe each other's authoritative 20Hz movements.
- [x] Locked corridor door blocks movement (`x < 390` AABB collision enforced server-side).
- [x] Out-of-range player (`> 82px` from terminal) cannot submit door programs.
- [x] Incorrect program (`power >= 100`) keeps door locked and returns boundary diagnostic (`power = 50`).
- [x] Valid program (`power >= 50`) unlocks door authoritatively for all clients and records a `PROGRAM_UNLOCK` event.
- [x] Duplicate submission after unlock is idempotent (`alreadyUnlocked: true`, zero duplicate events).
- [x] Both players walk freely through the unlocked doorway into Room B (`x > 465`).
- [x] Disconnected player is flagged `connected: false` and cleanly reconnects within the 25s grace window preserving exact `(x, y)` position.

---

## 4. Deployment Requirements (Persistent Game Server)

1. Deploy `apps/server` using `apps/server/Dockerfile` to **Fly.io**, **Railway**, or **Render** (single region initially, sticky WebSocket connections enabled).
2. Set `BETTER_AUTH_SECRET` on the persistent server to the **exact same value** configured in Vercel so HMAC tickets verify seamlessly.
3. Set `NEXT_PUBLIC_REALTIME_URL=wss://<your-server-host>/ws/lab` in Vercel project environment variables and redeploy `apps/web`.
4. For local development, run `pnpm --filter @codearena/server dev` (listens on `ws://localhost:4001/ws/lab`) alongside `pnpm --filter @codearena/web dev`.

---

## 5. Known Limitations & Recommended Next Step

- **Known Limitations:**
  - In-memory room registry on `apps/server` (single-instance); multi-node horizontal scaling will require Redis pub/sub or sticky room routing.
  - `apps/server` is ready for container deployment via `Dockerfile`, while `apps/web` on Vercel defaults to `ws://localhost:4001/ws/lab` until `NEXT_PUBLIC_REALTIME_URL` points to a deployed Fly.io/Railway instance.
- **Recommended Next Step (Phase 4A.2):** Deploy `apps/server` to Fly.io/Railway, wire `NEXT_PUBLIC_REALTIME_URL` in Vercel, and expand the lab into **Code Impostor v0.1** (multiple programmable stations, team objectives, and optional Colyseus delta-sync if room sizes exceed 8 players).
