# 02 — Tech Stack & System Architecture

This document defines the locked-in **Turborepo** monorepo architecture, technology stack, **Better Auth (Magic Link) + Nodemailer** authentication flow, **PostgreSQL + Drizzle ORM** schema, and sandbox security model for **CodeArena**.

---

## Locked-In Technology Stack

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Monorepo & Build** | **Turborepo** (`turbo.json`) + **`pnpm`** | Fast cached builds/tests, strict dependency boundaries, clean workspace sharing across apps & packages |
| **Frontend (`apps/web`)** | **Next.js** (App Router, TypeScript) | Fast SSR/CSR hybrid, clean routing, seamless Vercel/Node deployment |
| **Styling & Components** | **Tailwind CSS** + **`shadcn/ui`** + Lucide Icons | Full visual control over the Tactical Dark Esports design system with accessible Radix primitives |
| **Code Editor** | **Monaco Editor** (`@monaco-editor/react`) | Full VS Code editing experience in browser for Python & JavaScript/TypeScript |
| **2D Arena Renderer** | **HTML5 Canvas** (2D Context) | Smooth 60 FPS rendering of glowing tiles, bot interpolation, orbs, and `PULSE` waves |
| **Backend & Realtime (`apps/server`)** | **Hono** + **WebSockets (`ws`)** | Ultra-lightweight, fast TypeScript API server + dedicated low-latency WebSocket match streaming & 24/7 ladder worker |
| **Authentication** | **Better Auth** (Magic Link + Organization plugins) | Modern TypeScript-native auth with **passwordless Magic Link** sign-in and built-in B2B Organizations |
| **Transactional Email** | **Nodemailer** (SMTP + local Mailpit) | Sends Magic Link login emails, match/tournament notifications, and org invites via any SMTP provider |
| **Database & ORM** | **PostgreSQL 16** + **Drizzle ORM** | Type-safe, lightweight SQL with first-class Better Auth Drizzle adapter and zero-overhead queries |
| **Bot Sandbox** | Isolated Node `vm` / Python 3 Worker + Docker Mode | Hard 100ms per-tick timeouts, memory/output caps, and clean `SandboxExecutor` interface for Phase 5 MicroVMs |
| **Testing** | **Vitest** | Fast unit and integration testing across all Turborepo packages |

---

## Turborepo Monorepo Structure

```text
code-arena/
├── turbo.json                      # Turborepo task pipeline (build, dev, lint, test, typecheck)
├── pnpm-workspace.yaml             # Workspace definitions (apps/*, packages/*)
├── package.json                    # Root scripts (pnpm dev, pnpm build, pnpm test, pnpm db:push)
├── docker-compose.yml              # Local PostgreSQL 16 + Mailpit (local SMTP inbox for Magic Links)
├── design/                         # Visual design system spec & mockup
│   ├── design.md                   # Fonts, colors, spacing, shadows, component specs
│   └── design.png                  # High-resolution visual design board & Studio mockup
├── docs/                           # Architecture, phases, flows, SaaS, and master checklist
├── apps/
│   ├── web/                        # Next.js frontend (Studio, Arena, Leaderboard, Pricing, Courses)
│   └── server/                     # Hono REST API + Better Auth mount + WebSocket Gateway + Ladder Worker
└── packages/
    ├── db/                         # Drizzle ORM schema, migrations, Better Auth tables, seed script
    ├── auth/                       # Better Auth config (Magic Link + Organization plugins) + Nodemailer mailer
    ├── game-core/                  # Pluggable GamePlugin interface, GridPulse engine, ELO, AI bots
    ├── sandbox-runner/             # Isolated JS & Python bot execution engine + Dockerfile.sandbox
    └── ui/                         # Shared shadcn/ui primitives & Tactical Dark Esports theme tokens
```

### Turborepo Package Dependency Graph

```mermaid
flowchart TD
    Web["apps/web\n(Next.js + Tailwind + shadcn/ui)"]
    Server["apps/server\n(Hono + WS + Ladder Worker)"]
    UI["packages/ui\n(shadcn/ui + Theme Tokens)"]
    Auth["packages/auth\n(Better Auth Magic Link + Nodemailer)"]
    DB["packages/db\n(PostgreSQL + Drizzle ORM)"]
    GameCore["packages/game-core\n(GamePlugin + GridPulse + ELO)"]
    Sandbox["packages/sandbox-runner\n(JS & Python Isolated Workers)"]

    Web --> UI
    Web --> Auth
    Web --> GameCore
    Server --> Auth
    Server --> DB
    Server --> GameCore
    Server --> Sandbox
    Auth --> DB
```

---

## System Architecture Diagram

```mermaid
flowchart TD
    subgraph Client["apps/web (Next.js + shadcn/ui)"]
        Home["Homepage & Live Demo"]
        Studio["Bot Studio (Monaco + Training Ground)"]
        Canvas["2D Arena Renderer (Canvas + Scrubber)"]
        ArenaUI["Live 1v1 / 3v3 Lobbies & Ladder UI"]
    end

    subgraph Server["apps/server (Hono + WebSockets)"]
        HonoAPI["Hono REST API (Bots, Matches, Leaderboard, Orgs)"]
        BetterAuth["Better Auth Handler (/api/auth/*)"]
        WS["WebSocket Gateway (Live Stream & Lobbies)"]
        Ladder["24/7 Automated Ladder Worker"]
    end

    subgraph Email["Email Delivery"]
        Mailer["Nodemailer (SMTP / Local Mailpit)"]
    end

    subgraph EngineLayer["Execution Packages"]
        Engine["packages/game-core (GamePlugin Engine)"]
        Sandbox["packages/sandbox-runner (JS & Python Workers)"]
    end

    subgraph Persistence["Database"]
        PG[("PostgreSQL 16 (Drizzle ORM)")]
    end

    Home --> HonoAPI
    Studio --> HonoAPI
    ArenaUI --> WS
    Canvas --> WS
    Client --> BetterAuth

    BetterAuth --> Mailer
    BetterAuth --> PG
    HonoAPI --> PG
    HonoAPI --> Engine
    WS --> Engine
    Ladder --> Engine
    Engine --> Sandbox
    Engine --> PG
```

---

## Passwordless Authentication Architecture (Better Auth + Nodemailer)

No passwords are stored anywhere in CodeArena.

1. **Better Auth** is configured in `packages/auth` using the **Drizzle Adapter** and the **`magicLink`** plugin (plus the **`organization`** plugin for B2B workspaces).
2. When a user enters their email, Better Auth generates a cryptographically signed, short-lived, single-use token and calls our `sendMagicLink({ email, url })` hook.
3. Our **Nodemailer** transport (`packages/auth/src/mailer.ts`) sends a crisp dark-themed HTML Magic Link email:
   - **Local Development:** Connects to **Mailpit** (`localhost:1025`, web UI at `localhost:8025`) bundled in `docker-compose.yml` so developers can click Magic Links instantly without configuring external SMTP credentials.
   - **Production:** Uses any standard SMTP provider configured via `.env` (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`).
4. Clicking the link verifies the token, creates an HTTP-only secure session cookie, and redirects the user back to `/studio` or `/arena` with their local bot draft preserved.

---

## Deterministic Match Execution Loop

```mermaid
sequenceDiagram
    participant Engine as Game Engine (GridPulse)
    participant BotA as Sandbox Worker A (Python/JS)
    participant BotB as Sandbox Worker B (Python/JS)
    participant Clients as Connected Viewers (WebSocket)
    participant DB as PostgreSQL (Drizzle)

    Engine->>Engine: Seed RNG, build symmetric map, spawn bots
    loop Tick 1 to 150
        par Parallel Bot Execution (<= 100ms hard limit)
            Engine->>BotA: Send JSON GameState
            Engine->>BotB: Send JSON GameState
        end
        BotA-->>Engine: Return Action + debug logs
        BotB-->>Engine: Return Action + debug logs
        Engine->>Engine: Validate moves, resolve collisions, energy & territory
        Engine-->>Clients: Broadcast TickFrame
    end
    Engine->>DB: Persist Match, Replay JSON & updated ELO
    Engine-->>Clients: Broadcast MatchCompleted
```

---

## Pluggable Game Engine Contract (`GamePlugin`)

Every official and community game implements one shared TypeScript contract in `packages/game-core`:

```ts
export interface GamePlugin<TState, TAction, TFrame> {
  slug: string;                // e.g. "gridpulse"
  name: string;                // e.g. "GridPulse"
  mode: "BOT_ARENA" | "CODING_DUEL";
  teamSize: number;            // 1 for 1v1, 3 for 3v3
  maxTicks: number;            // e.g. 150

  createInitialState(seed: number, botIds: string[]): TState;
  getBotView(state: TState, botId: string): unknown;
  step(state: TState, actions: Record<string, TAction>): {
    nextState: TState;
    frame: TFrame;
    isFinished: boolean;
  };
  getResults(state: TState): {
    winnerBotId: string | null;
    scores: Record<string, number>;
  };
}
```

---

## Database Schema (PostgreSQL + Drizzle ORM)

```mermaid
erDiagram
    USER ||--o{ SESSION : has
    USER ||--o{ BOT : owns
    USER ||--o{ ORG_MEMBER : belongs_to
    ORGANIZATION ||--o{ ORG_MEMBER : contains
    USER ||--o{ SUBSCRIPTION : holds
    ORGANIZATION ||--o{ SUBSCRIPTION : holds
    GAME ||--o{ BOT : targets
    GAME ||--o{ MATCH : hosts
    MATCH ||--o{ MATCH_PARTICIPANT : includes
    BOT ||--o{ MATCH_PARTICIPANT : competes_in

    USER {
        text id PK
        text email UK
        text name
        text username UK
        boolean emailVerified
        text planTier "FREE | PRO"
        int eloRating "default 1200"
        timestamp createdAt
    }

    SESSION {
        text id PK
        text userId FK
        text token UK
        timestamp expiresAt
    }

    ORGANIZATION {
        text id PK
        text name
        text slug UK
        text planTier "EDU | TEAM | ENTERPRISE"
        timestamp createdAt
    }

    ORG_MEMBER {
        text id PK
        text organizationId FK
        text userId FK
        text role "owner | admin | member"
    }

    SUBSCRIPTION {
        text id PK
        text userId FK
        text organizationId FK
        text tier
        text status "ACTIVE | TRIALING | CANCELED"
        text stripeCustomerId
        timestamp currentPeriodEnd
    }

    GAME {
        text id PK
        text slug UK "gridpulse"
        text name
        text mode "BOT_ARENA | CODING_DUEL"
        int teamSize "1 or 3"
        boolean isOfficial
    }

    BOT {
        text id PK
        text userId FK
        text gameId FK
        text name
        text language "JAVASCRIPT | PYTHON"
        text code
        int version
        boolean isLadderActive
        int eloRating "default 1200"
        timestamp updatedAt
    }

    MATCH {
        text id PK
        text gameId FK
        text type "TRAINING | LIVE_1V1 | LIVE_3V3 | LADDER | DUEL"
        text status "QUEUED | RUNNING | COMPLETED | FAILED"
        int seed
        text winnerBotId
        jsonb replayData
        timestamp createdAt
    }

    MATCH_PARTICIPANT {
        text id PK
        text matchId FK
        text botId FK
        int score
        int eloBefore
        int eloAfter
    }
```

---

## Code Sandbox Security Model

1. **Per-Tick Hard Timeout:** Each `decide(state)` call is killed at **100ms** (500ms cold-start allowance). Timed-out bots default to `WAIT` and log a warning.
2. **Process & Memory Caps:** Isolated OS child processes with capped heap memory and max 8 KB stdout/stderr capture per match.
3. **Restricted Runtimes:**
   - **JavaScript:** Isolated Node `vm` inside a dedicated child process; no `require`, `process`, `fs`, `net`, or `child_process`.
   - **Python 3:** Restricted builtins (`open`, `exec`, `eval` removed; `__import__` whitelisted to safe libs like `math`, `random`, `collections`, `heapq`, `itertools`).
4. **Container & MicroVM Path:** Controlled via `SANDBOX_MODE=local | docker | microvm`. `Dockerfile.sandbox` enforces `--network=none`, `--read-only`, `--memory=128m`, `--cpus=0.5`, and non-root execution; Phase 5 scales to Firecracker/gVisor microVMs.
