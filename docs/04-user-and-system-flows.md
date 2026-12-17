# 04 — User & System Flows

This document maps every core user journey and backend flow—including **passwordless Better Auth Magic Link** sign-in via **Nodemailer**—so frontend UI, Hono API endpoints, and WebSocket events stay tightly aligned.

---

## Flow 1: Play-First Onboarding & Passwordless Magic Link Auth

Users experience autonomous coding immediately **before** signing up. When they are ready to save bots or compete, they sign in with a **passwordless Magic Link** (zero passwords).

```mermaid
flowchart TD
    Visit["Visitor lands on Homepage (/)"] --> Demo["Watches live auto-playing GridPulse Canvas demo"]
    Demo --> Click["Clicks 'Launch Training Ground'"]
    Click --> Studio["Enters /studio with working Python/JS starter bot"]
    Studio --> Edit["Edits decide(state) logic & clicks 'Run Battle'"]
    Edit --> Run["Server runs instant Training match vs Wanderer AI"]
    Run --> Watch["Watches bot battle on 2D Canvas + inspects tick console"]
    Watch --> Action{"Clicks 'Save Bot' or 'Deploy to Ranked Ladder'?"}
    Action -- "Keep experimenting" --> Edit
    Action -- "Yes (not signed in)" --> Modal["Sign In Modal: Enter Email Only (code preserved in localStorage)"]
    Modal --> BetterAuth["Better Auth generates signed Magic Link token"]
    BetterAuth --> Nodemailer["Nodemailer sends Magic Link email (SMTP / Mailpit in dev)"]
    Nodemailer --> Verify["User clicks Magic Link -> Better Auth creates HTTP-only session"]
    Verify --> Persist["Redirected to /studio -> Bot auto-saved to PostgreSQL (Drizzle)"]
```

---

## Flow 2: Bot Development & Iteration Loop (Training Ground)

1. Player selects language (**Python** or **JavaScript**) and writes/edits `decide(state)` in Monaco Editor.
2. Player picks a built-in sparring AI (`Wanderer`, `Greedy Collector`, or `Tactical Hunter`) and optionally locks a **Map Seed** to reproduce edge cases deterministically.
3. Clicking **Run Battle** calls `POST /api/matches/training` on the Hono server with `{ language, code, opponentTier, seed }`.
4. Server runs all 150 ticks via `packages/game-core` + `packages/sandbox-runner` (< 1.5s total) and returns `{ winner, scores, frames, botLogs, errors }`.
5. Frontend animates the battle on `ArenaCanvas` with play/pause, speed controls (0.5x–4x), and a Tick Console synced to the timeline scrubber.

---

## Flow 3: Live 1v1 Matchmaking & Private Lobby

```mermaid
sequenceDiagram
    participant P1 as Player 1 (Browser)
    participant P2 as Player 2 (Browser)
    participant WS as Hono + WebSocket Server
    participant Engine as Game Engine + Sandbox
    participant DB as PostgreSQL (Drizzle)

    P1->>WS: Join Queue (or Create Lobby code) with Bot A
    P2->>WS: Join Queue (or Join Lobby code) with Bot B
    WS-->>P1: MatchFound (matchId, opponent info)
    WS-->>P2: MatchFound (matchId, opponent info)
    WS->>Engine: Start GridPulse match (Bot A vs Bot B)
    loop Every Tick (streamed at visual cadence)
        Engine-->>WS: TickFrame
        WS-->>P1: TickFrame
        WS-->>P2: TickFrame
    end
    Engine->>DB: Save Match, Replay JSONB & updated ELO
    WS-->>P1: MatchFinished (winner, ELO delta, replayId)
    WS-->>P2: MatchFinished (winner, ELO delta, replayId)
```

---

## Flow 4: 24/7 Automated Ranked Ladder

```mermaid
flowchart TD
    Deploy["Player clicks 'Deploy to Ladder' on Bot v3"] --> Active["Drizzle updates Bot v3 isLadderActive = true"]
    Active --> Worker["Background Ladder Worker wakes up on interval"]
    Worker --> Pair["Pairs active bots within nearby ELO range"]
    Pair --> Sim["Runs deterministic GridPulse match via game-core + sandbox-runner"]
    Sim --> ELO["Computes ELO deltas (K=32 provisional / K=16 established)"]
    ELO --> Save["Persists Match, Replay JSONB & updated ratings to PostgreSQL"]
    Save --> Board["/leaderboard immediately shows updated ranks & clickable replays"]
```

---

## Flow 5: Phase 2–5 Flows (Built Into Architecture)

| Phase | Flow | Execution Path |
| :--- | :--- | :--- |
| **Phase 2** | **3v3 Team Lobby** | 3-player party or solo queue → 6 bots on 21×21 `GridPulse` map exchanging 64-byte JSON team signals every tick. |
| **Phase 2** | **Timed Coding Duel** | 1v1 live 10-minute algorithm race → `sandbox-runner` grades test cases → live progress bars (`7/10 tests passed`) streamed over WS. |
| **Phase 3** | **Interactive Course Mission** | `/courses/[slug]/[lesson]` opens `/studio` with a left Mission Drawer + automated deterministic Mission Validator. |
| **Phase 4** | **Community Game Publishing** | Author edits `game.ts` + `render.json` in `/create` → 4-stage automated validator (Determinism, Performance, Security, Smoke Test) → published with its own ELO ladder. |
| **Phase 5** | **B2B Org Private League** | Better Auth Organization Admin invites members via Nodemailer Magic Link → scoped private arena, tournament brackets, and Stripe seat billing. |
