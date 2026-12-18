# 06 — Master Progress Checklist

Living progress tracker for **CodeArena** covering every milestone from **Step 0** through **Phase 5**.
Legend: `[ ]` Pending · `[/]` In Progress · `[x]` Completed

---

## Step 0: Documentation & Design System Blueprint
- [x] Create `README.md` with project overview and documentation/design index
- [x] Create `docs/01-phases-and-mvp.md` (Detailed Phases 1–5 specs & `GridPulse` rules)
- [x] Create `docs/02-tech-stack-and-architecture.md` (Turborepo, `pnpm`, Hono, Drizzle ORM, Better Auth Magic Link, Nodemailer)
- [x] Create `docs/03-ui-and-design-system.md` (Screen wireframes & Tactical Dark Esports UX)
- [x] Create `docs/04-user-and-system-flows.md` (Play-first onboarding, Magic Link auth, Live 1v1, 24/7 Ladder)
- [x] Create `docs/05-saas-and-monetization.md` (4 pillars: Free / Pro / Creator / Organizations, Nigeria Paystack regional pricing, minor-unit entitlements, AI Intelligence & Creator roadmap)
- [x] Create `docs/06-master-checklist.md` (this living checklist)
- [x] Create `design/design.md` (Complete 14-section visual design system spec — Option C: Editorial Stone + Signal Orange)
- [x] Generate `design/design.png` (14-section Figma-style visual design system poster)
- [x] Create `docs/screens/landing-page/` (`landing-page.md`, `landing-page.png`, `landing-page.html`)
- [x] Create `docs/screens/auth/` (`sign-in.md`, `sign-in.png`, `sign-in.html`, `magic-link-sent.md`, `magic-link-sent.png`, `magic-link-sent.html`)
- [x] Create `docs/screens/onboarding/` (`onboarding.md`, `onboarding.html`, `step-1-identity.png`, `step-2-language-skill.png`, `step-3-goal-bot.png`)
- [x] Create `docs/screens/dashboard/` (`dashboard.md`, `dashboard.png`, `dashboard.html` — with bottom-center floating dock)
- [x] Create `docs/screens/studio/` (`studio.md`, `home/`, `problems/`, `bots/`, `bot-ide/`, `experiments/` — Equal Problem Solving & Bot Dev Hub, Practice IDE + Progressive Hints + AI Coach, My Bots + 4-Step Wizard + Docs, Focused Bot IDE + Tick Inspector + Versions/Deploy, Pro Batch Simulation Lab & Profiler)
- [x] Create `docs/screens/arena/` (`arena.md`, `arena.png`, `arena.html` — Live 1v1 Queue, Private Lobbies & WebSocket Stage)
- [x] Create `docs/screens/ladder/` (`ladder.md`, `home/`, `progression/`, `automated/`, `profile/`, `insights/` — Independent Rating Pools, Global/Country Rankings & Podium, 5-Match Placements, Rating History & 3-Month Seasons, 24/7 Automated Bot Ladder, Free Shareable Profiles & Privacy, Pro Competitive Intelligence & Achievements)
- [x] Create `docs/screens/monetization/` (`monetization.md`, `pricing/`, `checkout/`, `billing/`, `creator-and-orgs/` — Regional Pricing, Paystack Checkout, Billing Settings, Creator & Organizations)

---

## Phase 1: Core 1v1 Autonomous Arena & Training Ground (MVP)

### 1.1 Turborepo & Local Infrastructure
- [x] Initialize Turborepo (`turbo.json`, `pnpm-workspace.yaml`, root `package.json`, shared TypeScript configs)
- [x] Create `docker-compose.yml` with **PostgreSQL 16** and **Mailpit** (local SMTP inbox for Magic Link testing)
- [x] Scaffold workspace apps & packages: `apps/web`, `apps/server`, `packages/db`, `packages/auth`, `packages/game-core`, `packages/sandbox-runner`, `packages/ui`, `packages/billing`, `packages/entitlements`

### 1.2 Database & Passwordless Auth (`packages/db`, `packages/auth`)
- [x] Define Drizzle ORM schema (`user`, `session`, `account`, `verification`, `organization`, `member`, `invitation`, `bot_projects`, `player_ratings`)
- [x] Push Drizzle schema to Neon PostgreSQL (`pnpm --filter @codearena/db db:push`)
- [x] Configure **Better Auth** with Drizzle adapter, **Magic Link** plugin (passwordless), and **Organization** plugin
- [x] Configure **Nodemailer** transport (`SMTP_*` env vars) with Option C HTML Magic Link email template
- [x] Build `/sign-in`, `/sign-in/sent`, 3-step `/onboarding` wizard, and authenticated `/dashboard` starter

### 1.3 Game Engine (`packages/game-core`)
- [x] Define deterministic `GridPulse` state, action, frame, and `BotController` contracts
- [x] Implement deterministic `GridPulse` 15×15 engine (seeded Mulberry32 symmetric map, `MOVE`, `DASH`, `PULSE`, `WAIT`, orb spawning, collisions, scoring)
- [x] Implement built-in AI sparring opponents (`Wanderer`, `Greedy Collector`, `Tactical Hunter`)
- [x] Add Python & JavaScript starter bot templates
- [x] Implement ELO rating calculator (`K=32`, 5-match placement rule, Rank Tiers)
- [x] Write & pass Vitest tests for `GridPulse` determinism, rules, and ELO math

### 1.4 Isolated Sandbox (`packages/sandbox-runner`)
- [x] Implement unified `SandboxExecutor` interface with 100ms per-tick timeout & null-prototype context
- [x] Implement isolated JavaScript/TypeScript worker (`node:vm` with blocked `process`/`require`/`fs`/`fetch`)
- [x] Add serverless-safe Python starter fallback adapter
- [ ] Add optional `Dockerfile.sandbox` for `SANDBOX_MODE=docker` (Phase 2/5)

### 1.5 Backend API, Playable Arena & Live Neon Ladder (`apps/web/src/app/api` + `apps/server`)
- [x] Mount Better Auth handler (`/api/auth/[...all]`) + onboarding & handle check endpoints
- [x] Implement centralized Entitlements helper (`FREE` / `PRO` / `CREATOR` limits in `@codearena/entitlements`)
- [x] Implement Bot CRUD, validation & deployment endpoints (`/api/studio/bots`, `/api/studio/bots/[botId]`)
- [x] Implement instant Training Simulation endpoint (`/api/studio/simulate`)
- [x] Implement playable Ranked & Casual Arena Bot Battle endpoint (`/api/arena/play`) persisting matches & ELO to Neon PostgreSQL
- [ ] Implement WebSocket Live 1v1 matchmaking queue & private lobby rooms (`/ws/matches/:id`)

### 1.6 Frontend Web App (`apps/web` + `packages/ui`)
- [x] Configure Tailwind CSS with exact `design/design.md` Option C tokens (`Space Grotesk`, `Inter`, `JetBrains Mono`, Editorial Stone + Signal Orange)
- [x] Build reusable `GridPulseReplayCanvas` HTML5 2D renderer (15×15 grid, orbs, `PULSE` rings, playback speed & tick scrubber)
- [x] Build Homepage (`/`) with live auto-playing `GridPulse` demo, Top Ranked Bots preview, and regional pricing powered by `@codearena/billing`
- [x] Build Bot Studio (`/studio`) & split-screen Monaco Bot IDE (`/studio/gridpulse/[botId]`) with Save, Validate, Deploy, Simulation Lab & Tick Inspector
- [x] Build Passwordless Magic Link Sign-In (`/sign-in`, `/sign-in/sent`), 3-step `/onboarding`, and adaptive `/dashboard`
- [x] Build Live Arena (`/arena`) with playable Ranked/Casual GridPulse Battle Stage, Replay Viewer, Verdict HUD, and Recent Matches
- [x] Build Live Neon Ranked Leaderboard (`/leaderboard`) with Global/Country filtering and standard tie ranking (`#1, #2, #2, #4`)
- [ ] Build standalone Pricing page (`/pricing`) & Replay share route (`/replays/[id]`)

### 1.7 Phase 1 Verification
- [ ] All Vitest unit & sandbox security tests pass (`pnpm turbo test`)
- [ ] Full Turborepo build & typecheck pass (`pnpm turbo build typecheck`)
- [ ] End-to-end manual walkthrough verified (Play-First Studio → Nodemailer Magic Link via Mailpit → Live 1v1 → Ranked Ladder & Replay)

---

## Phase 2: Live Coding Duels, Automated Bot Ladder & FlagHeist

### 2.1 Database & Schema Extensions (`packages/db`)
- [x] Add `coding_duels`, `duel_submissions`, `automated_ladder_entries`, and `matches.replay_json` tables to Neon PostgreSQL
- [x] Seed curated Coding Duel problems (Easy / Medium) with visible sample + hidden Boundary/Edge/Performance test suites

### 2.2 Live Coding Duels, Presence & Automated Ladder (`packages/sandbox-runner`, `apps/web`)
- [x] Build isolated server-side Coding Duel Judge (`judgeCodingDuelSubmission` in `node:vm` with 250ms per-test timeout & hidden test protection)
- [x] Build low-latency Coding Duel Lobby (`A08`), Immersive Workspace (`A09`/`A10`) with live RTT ping & opponent offline detection, and Results/Review (`A13`/`A14`)
- [x] Build Shareable GridPulse Replays (`/replays/[matchId]` — `A15`) with Tick Inspector, Action Distribution & Studio deep-link
- [x] Build 24/7 Automated Bot Ladder (`/leaderboard/bots/gridpulse` — `L10`/`L11`) with persistent slot, version replacement & Pause/Resume

### 2.3 Second Official Game — `FlagHeist` (`packages/game-core`, `apps/web`)
- [x] Build deterministic 15×15 **`FlagHeist`** (Capture the Flag with `DASH` & `TAG` mechanics) + Vitest determinism test
- [x] Build `FlagHeistCanvas` 2D renderer, `/arena/flagheist` playable stage, `/studio/docs/flagheist`, and independent `bot:flagheist:live` leaderboard pool
- [ ] Extend `GridPulse` & `FlagHeist` to 21×21 3v3 team mode with 64-byte Team Signal Protocol (Phase 2.5 expansion)

---

## Phase 3: Interactive Courses, Guided Missions & Skill Tracks

### 3.1 Database & Content Model (`packages/db`)
- [x] Add `user_mission_progress` and `user_certificates` tables to Neon PostgreSQL
- [x] Wire Track 1 Free + Tracks 2 & 3 Pro/Open Beta curriculum (`apps/web/src/lib/courses.ts`)

### 3.2 Curriculum Authoring (3 Skill Tracks, 9 Guided Missions)
- [x] Author **Track 1 — Autonomous Movement Foundations** (Wall Avoidance, Energy Economy & PULSE, Capstone vs `Wanderer`)
- [x] Author **Track 2 — Pathfinding & Territory Heuristics** (Nearest-Orb Interception, DASH Sprints, Capstone vs `Greedy Collector`)
- [x] Author **Track 3 — Adversarial AI & FlagHeist** (Contested Frontier, FlagHeist Capture & TAG, Capstone vs `Tactical Hunter`)

### 3.3 Mission Validator & Progression Engine (`apps/web/src/app/api/courses/validate`)
- [x] Build deterministic **Mission Validator** running fixed test seeds in isolated `node:vm` and grading objective checkmarks
- [x] Implement idempotent Course XP tracking and automatic verifiable certificate generation

### 3.4 Phase 3 Frontend UI (`apps/web`)
- [x] Build `/courses` track catalog with progress bars, difficulty/tier pills, XP counter & certificate links
- [x] Build `/courses/[trackSlug]/[missionSlug]` guided Mission Studio (Monaco Editor + live Replay Canvas + 3-level progressive hints)
- [x] Build shareable verifiable certificate page (`/certificates/[id]`)

### 3.5 Phase 3 Verification
- [x] All 3 tracks playable end-to-end with deterministic validation, live replay playback & certificate issuance

---

## Phase 4: Real-Time Programmable Multiplayer & Community Game Creator SDK

### 4A.1 Real-Time Programmable Multiplayer Prototype (Code Impostor — Multiplayer Lab)
- [x] Architecture Audit & Security Review documented ([docs/07-phase-4a1-architecture-and-security.md](./07-phase-4a1-architecture-and-security.md))
- [x] Build zero-eval AST constrained Python expression validator (`packages/sandbox-runner/src/safe-expression.ts` + Vitest suite)
- [x] Build authoritative 20Hz WebSocket room server (`apps/server/src/lab/*`) with HMAC Better Auth tickets, AABB door collisions, proximity terminal checks & 25s reconnect grace window
- [x] Build `/games` experimental entry point, room lobby, 60 FPS Canvas 2D top-down world (`CodeImpostorLabCanvas.tsx`), and contextual programming overlay
- [x] Verify end-to-end with 2 independent authenticated WebSocket clients (`apps/server/src/lab/lab.integration.test.ts`)
- [x] Add persistent container deployment `apps/server/Dockerfile` for Fly.io / Railway / Render

### 4.1 Creator SDK (`packages/sdk` → `@codearena/sdk`)
- [ ] Publish `defineGame()` helper wrapping `GamePlugin<TState, TAction, TFrame>`
- [ ] Build declarative **Render Layer Schema** (grids, entities, shapes, beams/rings, HUD counters) so custom games render automatically on `ArenaCanvas`
- [ ] Add Python & JavaScript starter template scaffolding helpers

### 4.2 Validation Pipeline & Versioning (`apps/server` & `packages/db`)
- [ ] Add `game_versions`, `game_reviews`, `game_reports`, and `creator_profiles` tables
- [ ] Build 4-stage automated Publishing Validator:
  1. Determinism check (byte-identical replay across 2 seeded runs)
  2. Performance budget check (150 ticks < 200ms engine time)
  3. Security static scan (blocks unsafe globals/network/fs)
  4. Starter bot smoke test (Python & JS templates pass cleanly)
- [ ] Auto-provision Training Ground, Live Lobbies, and dedicated ELO Leaderboard for every published game

### 4.3 Phase 4 Frontend UI (`apps/web`)
- [ ] Build Browser Creator Studio (`/create`) with `game.ts` editor, `render.json` preview, and live 2-bot simulation harness
- [ ] Build Community Games Directory (`/games`) with filters (Official vs Community, 1v1/3v3/Duel, Top Rated)
- [ ] Build Game Overview & Reviews page (`/games/[slug]`) with version history and moderation flagging

### 4.4 Phase 4 Verification
- [ ] End-to-end test: author a brand-new 2D game in `/create`, pass all 4 validation stages, publish, and play a ranked match on it

---

## Phase 5: SaaS Launch, B2B Private Leagues & Production Scale

### 5.1 Stripe Billing & Entitlements (`apps/server` & `packages/db`)
- [ ] Implement Stripe Checkout (`POST /api/billing/checkout`) for B2C Pro ($15/mo, $144/yr) and B2B Organization seat plans ($99+/mo)
- [ ] Implement Stripe Customer Portal (`POST /api/billing/portal`) for self-serve upgrades, cancellations, and invoices
- [ ] Implement idempotent signed Webhook handler (`POST /api/billing/webhook`) syncing `subscriptions`, `users.planTier`, and `organizations.planTier`

### 5.2 B2B Organization Workspaces & Tournaments (`apps/server` & `apps/web`)
- [ ] Build `/org/[slug]` workspace powered by Better Auth Organization plugin
- [ ] Build member invite flow via **Nodemailer Magic Link** emails + seat limit enforcement
- [ ] Build Private Arenas & Org-only Leaderboards (scoped access control)
- [ ] Build automated **Tournament Bracket Engine** (Swiss, Single-Elimination, Double-Elimination with live spectator links)
- [ ] Build Admin/Instructor Analytics Dashboard (submission history, replay review, CSV/JSON grading/hiring export, code similarity signals)

### 5.3 Production Sandbox & Horizontal Scaling
- [ ] Upgrade `SandboxExecutor` to **Firecracker / gVisor microVM** worker pools
- [ ] Add Redis pub/sub + BullMQ job queues to decouple Hono API pods from Match Execution and 24/7 Ladder workers
- [ ] Archive large match Replay JSON files to S3 / Cloudflare R2 object storage
- [ ] Add production observability (Sentry error tracking, structured JSON logs, sandbox timeout & queue latency alerts)

### 5.4 Phase 5 Verification
- [ ] End-to-end Stripe Checkout, Webhook sync, entitlement unlock, and Portal verified in Stripe test mode
- [ ] Org admin creates a private league, invites members via Magic Link, runs a full tournament bracket, and exports CSV results
- [ ] Load test verifies 50+ concurrent sandboxed matches run with strict isolation and zero memory leaks
