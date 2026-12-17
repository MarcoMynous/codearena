# 01 — Phases & Detailed Roadmap (Phase 1 to Phase 5)

This document is the single source of truth for **what we build in every phase**, **how each phase works**, and **what "Done" means**—so we never lose direction or rebuild work later.

---

## High-Level Phase Map

```mermaid
flowchart LR
    P1["Phase 1: MVP\n1v1 GridPulse Arena\nBot Studio & Training\nPython/JS Sandbox\nBetter Auth Magic Link\n24/7 ELO Ladder"]
    P2["Phase 2: Multi-Mode\n3v3 Team Battles\n2nd Game (FlagHeist)\nTimed Coding Duels\nSeasons & Rank Tiers"]
    P3["Phase 3: Learning Hub\nInteractive Courses\nGuided Missions\n3 Skill Tracks\nXP, Streaks & Badges"]
    P4["Phase 4: Ecosystem\n@codearena/sdk\nBrowser Creator Studio\nDeterminism Validator\nCommunity Ladders"]
    P5["Phase 5: SaaS Scale\nStripe B2C & B2B\nOrg Private Leagues\nTournaments & Admin\nMicroVM Sandbox"]

    P1 --> P2 --> P3 --> P4 --> P5
```

---

## Phase 1: Core 1v1 Autonomous Arena & Training Ground (MVP)

**Objective:** Launch a complete, playable, competitive 1v1 autonomous programming platform where any developer can write a bot in Python or JavaScript, test it against AI in 10 seconds without signing up, challenge friends live, and climb a 24/7 ELO ladder.

### 1.1 Flagship Game #1: `GridPulse` (Territory & Energy Control)
- **Board:** 15 × 15 deterministic grid generated from a 32-bit match seed, with 180-degree rotational symmetry for walls and Energy Orb spawn points.
- **Duration:** 150 ticks max.
- **Starting Positions:** Bot A at `(1, 1)`, Bot B at `(13, 13)`.
- **Bot Input (`GameState` JSON per tick):**
  ```json
  {
    "tick": 12,
    "maxTicks": 150,
    "gridSize": 15,
    "self": { "id": "bot-a", "x": 2, "y": 4, "energy": 3, "score": 14 },
    "opponents": [{ "id": "bot-b", "x": 12, "y": 10, "energy": 2, "score": 11 }],
    "walls": [[7, 6], [7, 7], [7, 8]],
    "orbs": [[7, 3], [7, 11]],
    "territory": { "2,4": "bot-a", "12,10": "bot-b" }
  }
  ```
- **Actions:**
  - `MOVE_N`, `MOVE_S`, `MOVE_E`, `MOVE_W` (0 energy): Move 1 tile and claim it.
  - `DASH_N`, `DASH_S`, `DASH_E`, `DASH_W` (2 energy): Leap 2 tiles (blocked by walls) and claim landing tile.
  - `PULSE` (3 energy): Claim a 3×3 burst of tiles around the bot (overwrites enemy tiles).
  - `WAIT` (0 energy): Stay put and gain `+1` energy (max `6`).
- **Resolution:** Simultaneous per tick (100ms hard timeout; invalid/timeout defaults to `WAIT`). Same-tile collisions bounce both bots back. Energy Orbs grant `+2` energy and respawn symmetrically every 15 ticks.
- **Win Condition:** Highest territory count at tick 150 (tie-breaker: highest remaining energy, then Draw).
- **Built-in Training AI Opponents:**
  1. `Wanderer` (Tier 1): Valid random movement, never uses `PULSE`.
  2. `Greedy Collector` (Tier 2): Manhattan distance toward nearest unclaimed tile/orb; uses `PULSE` at max energy.
  3. `Tactical Hunter` (Tier 3): BFS pathfinding, targets contested clusters, times `PULSE` on opponent territory.

### 1.2 Core Features in Phase 1
- **Turborepo Monorepo (`pnpm` + `turbo.json`)** with `apps/web`, `apps/server`, and shared `packages/*`.
- **Passwordless Auth:** Better Auth with **Magic Link** plugin + **Nodemailer** (SMTP + local Mailpit for zero-setup dev testing).
- **Play-First Bot Studio (`/studio`):** Monaco IDE (Python & JS/TS), local draft persistence for anonymous users, 2D HTML5 Canvas renderer with playback scrubber (0.5x–4x), and synchronized Tick Console.
- **Live 1v1 Arena (`/arena`):** Quick Match 1v1 queue + Private Lobby room codes streamed live via WebSockets.
- **24/7 Ranked Ladder (`/leaderboard` & `/replays/[id]`):** Deploy an active bot, background worker pairs ELO-matched bots, updates ratings (`K=32` provisional / `K=16` established), and saves full replays.
- **SaaS Schema Foundations:** `FREE`, `PRO`, and `ORGANIZATION` plan tiers + centralized entitlement checks + `/pricing` page.

### 1.3 Phase 1 Definition of Done
- [ ] Anonymous user opens `/studio`, runs a Python or JS bot vs `Wanderer` in < 10 seconds, and scrubs the Canvas replay.
- [ ] User signs in via **Better Auth Magic Link** delivered by **Nodemailer**, saves bots, and deploys to the Ranked Ladder.
- [ ] Infinite loops and forbidden imports (`os`, `fs`) are terminated cleanly inside the 100ms tick budget.
- [ ] Two users play a Live 1v1 WebSocket match and both see identical deterministic outcomes + ELO updates.

---

## Phase 2: 3v3 Team Autonomous Battles & Timed Coding Duels

**Objective:** Add team-based autonomous coordination (3v3), a second built-in arena game, and real-time head-to-head algorithm coding races so players have multiple competitive ladders to master.

### 2.1 3v3 Team Autonomous Mode
- **Mechanics:**
  - `GridPulse 3v3` runs on an expanded **21 × 21 symmetric arena** with 3 bots per team (Team Cyan vs Team Coral).
  - Each player writes their own bot (or a 3-player party brings 3 specialized bots: e.g., *Scout*, *Harvester*, *Disruptor*).
  - **Team Signal Protocol:** Every tick, each bot can emit a lightweight JSON signal (max 64 bytes, e.g., `{ "target": [10, 10], "intent": "PULSE" }`) that is delivered to teammates on the next tick—enabling real multi-agent coordination!
- **Party & Team Matchmaking:**
  - Create a 3-player party lobby with invite code, or solo-queue into 3v3 where the matchmaker groups 3 players of similar ELO.
  - Team ELO is calculated using average team rating with individual player deltas.

### 2.2 Second Official Arena Game: `FlagHeist` (Capture the Flag)
- **Mechanics:** 1v1 (2 units each) or 3v3 (1 unit per player). Teams defend their home flag, navigate chokepoints, tag enemy carriers to drop the flag, and score by returning the enemy flag to base.
- **Why:** Validates that our `GamePlugin` interface effortlessly supports completely different win conditions and game physics.

### 2.3 Timed Coding Duels (1v1 Speed & Efficiency Races)
- **Format:** Live 1v1 algorithm duels (10-minute timer) — inspired by Clash of Code / LeetCode contests.
- **Modes:**
  - **Fastest Solve:** First player to pass 100% of hidden test cases wins.
  - **Shortest / Cleanest Code (Golf):** Lowest character count among passing solutions wins.
  - **Performance Duel:** Fastest median runtime across large benchmark inputs wins.
- **Execution:** Reuses `packages/sandbox-runner` with a dedicated `TestCaseRunner` mode (batch stdin/stdout test evaluation).

### 2.4 Competitive Seasons & Rank Tiers
- **Tiers:** Bronze → Silver → Gold → Platinum → Diamond → Master → Grandmaster (computed from ELO + minimum matches played).
- **Seasons:** 90-day seasons with soft ELO compression, seasonal leaderboard snapshots, and permanent profile badges.

### 2.5 Phase 2 Schema & UI Additions
- **Database (`packages/db`):** `teams`, `team_members`, `duel_problems`, `duel_test_cases`, `duel_submissions`, `seasons`, `season_standings`.
- **UI Screens:**
  - `/arena/3v3` — Party builder, teammate bot slot viewer, and 21×21 Canvas zoom/pan.
  - `/duels` — Timed Coding Duel lobby, live opponent progress bar (e.g., *"Opponent passed 7/10 tests"*), and post-duel side-by-side solution diff viewer.

### 2.6 Phase 2 Definition of Done
- [ ] A 3v3 `GridPulse` match runs with 6 sandboxed bots exchanging team signals within tick budgets.
- [ ] `FlagHeist` is selectable in both `/studio` and `/arena` via the same `GamePlugin` registry.
- [ ] Two players complete a live 10-minute Timed Coding Duel with live test-case progress streaming and automatic ELO update.
- [ ] Rank tier badges (Bronze–Grandmaster) appear across profiles and leaderboards.

---

## Phase 3: Interactive Courses, Guided Missions & Skill Tracks

**Objective:** Bridge the gap between beginners and competitive ladder players by teaching real computer science & AI concepts through playable arena missions.

### 3.1 Curriculum & Skill Tracks
1. **Track 1 — Autonomous Movement Foundations (Beginner):**
   - Coordinates, grid boundaries, wall avoidance, deterministic state machines, and energy management.
   - *Capstone:* Beat `Wanderer` in 3 consecutive seeds.
2. **Track 2 — Pathfinding & Graph Algorithms (Intermediate):**
   - Breadth-First Search (BFS), Dijkstra's algorithm, A* heuristics, and Flood Fill for territory valuation.
   - *Capstone:* Beat `Greedy Collector` with a 20+ tile margin.
3. **Track 3 — Adversarial Strategy & Multi-Agent AI (Advanced):**
   - Opponent prediction, Voronoi territory partitioning, Minimax / Alpha-Beta pruning, and 3v3 role coordination.
   - *Capstone:* Beat `Tactical Hunter` and place in Silver+ on the ranked ladder.

### 3.2 Interactive Lesson Runner (Inside `/studio`)
- Reuses the exact `/studio` Monaco + Canvas workspace, adding a collapsible **Mission Panel** on the left:
  - Concise visual explanation + interactive diagram of the concept.
  - **Targeted Mission Objectives** (e.g., *"Collect 4 Energy Orbs in under 35 ticks without hitting a wall"*).
  - Automated **Mission Validator** running deterministic test seeds and showing checkmarks per objective.
  - Optional progressive hints (Hint 1 → Hint 2 → Reference approach) so learners never get permanently stuck.

### 3.3 Progression, Streaks & Certificates
- **XP & Daily Streaks:** Completing missions and daily coding duels builds streaks and profile XP.
- **Track Certificates:** Verifiable shareable URL (`/certificates/[id]`) upon completing all missions + capstone of a track (Pro feature for tracks 2 & 3; Track 1 free).

### 3.4 Phase 3 Schema & UI Additions
- **Database (`packages/db`):** `courses`, `lessons`, `mission_objectives`, `user_lesson_progress`, `certificates`.
- **UI Screens:**
  - `/courses` — Track catalog with progress rings, difficulty pills, and Free/Pro indicators.
  - `/courses/[slug]/[lessonSlug]` — Guided Mission Studio mode.

### 3.5 Phase 3 Definition of Done
- [ ] All 3 tracks (minimum 15 interactive lessons total) are playable end-to-end in Python and JavaScript.
- [ ] Mission Validator deterministically grades objectives and unlocks the next lesson automatically.
- [ ] Track completion awards a profile badge and verifiable certificate link.

---

## Phase 4: Community Game Creator SDK & Marketplace

**Objective:** Empower users to design, test, and publish their own competitive programming games and algorithm concepts—turning CodeArena into an ever-growing platform.

### 4.1 `@codearena/sdk` (Standardized Game Authoring Kit)
- A published TypeScript SDK exposing:
  - `defineGame()` helper implementing `GamePlugin<TState, TAction, TFrame>`.
  - Declarative **Render Layer Schema** (grids, entities, sprites/shapes, beams/rings, HUD counters) so creators don't have to write raw Canvas boilerplate to get a crisp Tactical Dark Esports visualizer!
  - Starter template generators for Python and JavaScript bots.

### 4.2 Browser-Based Creator Studio (`/create`)
- **Split-Screen Game Authoring IDE:**
  - Edit `game.ts` (rules engine), `render.json` (visual config), and `starter-bots` (Python/JS) right in the browser.
  - **Live Simulation Preview:** Instantly test two sample bots playing the creator's custom game on the 2D Canvas.
- **Automated Validation Pipeline (Before Publishing):**
  1. **Determinism Check:** Runs the same seed twice and verifies byte-identical replay output.
  2. **Performance Budget Check:** Ensures 150 ticks of engine step logic execute in < 200ms total.
  3. **Security Static Scan:** Blocks network/filesystem/unsafe globals inside custom game scripts.
  4. **Starter Bot Smoke Test:** Confirms both Python and JS starter templates play cleanly without errors.

### 4.3 Community Games Directory & Ladders
- **Discovery Hub (`/games`):** Filter by Official vs Community, Game Mode (1v1, 3v3, Duel), Most Played, and Highest Rated.
- **Dedicated Ladder per Game:** Every published community game automatically gets its own Training Ground, Live Lobby support, and ELO Leaderboard.
- **Moderation & Versioning:** Immutable game versions (`v1.0.0`, `v1.1.0`) so existing replays never break when a creator updates rules; community flagging & admin approval for "Featured" status.

### 4.4 Phase 4 Schema & UI Additions
- **Database (`packages/db`):** `game_versions`, `game_reviews`, `game_reports`, `creator_profiles`.
- **UI Screens:** `/create` (Creator Studio), `/games` (Community Game Browser), `/games/[slug]` (Game Overview & Ladder).

### 4.5 Phase 4 Definition of Done
- [ ] A user can author a brand-new 2D bot game in `/create`, pass all 4 automated validation checks, and publish it.
- [ ] Other users can immediately play the published community game in `/studio`, `/arena`, and climb its ELO leaderboard.

---

## Phase 5: SaaS Launch, B2B Private Leagues & Production Scale

**Objective:** Activate full B2C & B2B recurring revenue via Stripe, deliver private organization infrastructure for schools/bootcamps/hiring teams, and scale the sandbox for production traffic.

### 5.1 Stripe Billing & Subscription Lifecycle
- **B2C Pro ($15/mo or $144/yr):** Self-serve Stripe Checkout + Customer Portal (upgrade, downgrade, cancel, invoices).
- **B2B Organizations ($99/mo+ seat-based):** Built on **Better Auth's Organization Plugin** + Stripe seat-quantity subscriptions (`EDU`, `TEAM`, `ENTERPRISE`).
- **Webhooks (`POST /api/billing/webhook`):** Idempotent handling of `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`, and `invoice.payment_failed`.

### 5.2 B2B Organization Workspaces (`/org/[slug]`)
- **Private Arenas & Custom Leaderboards:** Only invited org members (students, bootcamp cohorts, or job candidates) can view and compete.
- **Tournament Bracket Engine:** Automated Swiss or Single/Double-Elimination brackets with scheduled live rounds and spectator links.
- **Admin & Instructor Analytics:**
  - Member activity, bot submission history, and replay viewer.
  - Exportable CSV/JSON reports for grading or hiring scorecards.
  - Code similarity flags to assist academic/assessment integrity.

### 5.3 Production Infrastructure & MicroVM Sandbox
- **Sandbox Upgrade:** Replace local subprocess/Docker runner with **Firecracker / gVisor microVM** worker pools (zero changes to `game-core` thanks to `SandboxExecutor`).
- **Horizontal Scaling:**
  - Redis pub/sub + BullMQ job queues for decoupling API pods from Match Execution workers and the 24/7 Ladder scheduler.
  - Replay JSON archival to S3/R2 object storage (keeping PostgreSQL lean and fast).
- **Observability:** Structured logging, Sentry error tracking, queue latency metrics, and sandbox timeout alerts.

### 5.4 Phase 5 Definition of Done
- [ ] End-to-end Stripe checkout, webhook sync, entitlement unlocking, and billing portal tested in Stripe test & live modes.
- [ ] An Organization admin can create a private league, invite members via Better Auth Magic Link, run a tournament bracket, and export results.
- [ ] Load test confirms 50+ concurrent sandboxed matches run reliably with strict isolation and zero memory leaks.
