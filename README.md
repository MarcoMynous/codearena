# CodeArena

> **Multiplayer Esports & Game-Creation Platform for Programmers** — developers write autonomous bots from the ground up in Python or JavaScript/TypeScript that battle head-to-head in real-time 1v1, 3v3, and Co-op arenas, creators publish new programming games, and schools, bootcamps, or tech companies host live coding competitions.

---

## 1. Project Context & What Makes CodeArena Different

Existing coding platforms each solve only one static slice:
- **LeetCode / HackerRank / Codewars:** Solo text puzzles (`stdin -> stdout`) that are boring to watch and trivial to cheat with LLMs.
- **Older bot-coding platforms:** Closed game catalogs, dated UIs, and no turnkey competition hosting for schools or hiring teams.

**CodeArena combines 3 layers into one platform:**
1. **Live Multiplayer Autonomous Coding (Hard to Cheat, Fun to Watch):** Players write `decide(state)` bot logic that moves, gathers energy, and reacts to real human opponents on deterministic 2D arenas (1v1 Ranked, 1v1 Casual, 3v3 Squads, Co-op, plus Timed Coding Duels) with live WebSocket spectating and a 24/7 automated ELO ladder.
2. **Open Community Game Creator (`@codearena/sdk`):** Like "Roblox for competitive programming" — developers and instructors can author and publish custom programming games (territory control, capture the flag, resource routing, swarm defense) and automatically get sandboxing, a 2D renderer, and a ranked ladder.
3. **Turnkey Competition Hosting (Schools, Bootcamps, Hackathons & Hiring):** Organizations spin up a private arena in 2 minutes, invite students or candidates via passwordless Magic Links, project live bot battles on a screen, run automated tournament brackets, and export graded results.

---

## 2. Monetization Model (Never Pay-to-Win · Regional Pricing)

CodeArena operates on four commercial pillars: **Free (Play & Compete)**, **Pro (Learn & Improve)**, **Creator (Build, Publish & Earn)**, and **Organizations (Educate, Host Competitions & Discover Talent)**. Competitive integrity is strict: **paid plans never grant extra CPU time, extra energy, or in-match advantages.**

| Tier | Who It Serves | Key Entitlements | Nigeria Launch (Paystack · Confirmed) | US Provisional (Future Stripe) |
| :--- | :--- | :--- | :---: | :---: |
| **Free** | Every developer | Unlimited ranked Coding Duels & Bot Battles, 3 saved bots, 100 Studio runs/mo, 3 AI summary reviews/mo, Track 1 course | **`₦0`** | **`$0`** |
| **Pro** | Competitive coders, CS students, job seekers | 30 saved bots + version diffs, 1,000 Studio runs/mo, 30 deep post-match AI reviews/mo, full replay archive & tick profiler, all courses + certificates, private rooms | **`₦8,000/mo`** (`₦80,000/yr`) | **`$7.99/mo`** (`$79.90/yr`) |
| **Creator** *(Beta)* | Game authors, educators & community hosts | 100 saved bots, 3,000 runs/mo, 100 AI reviews/mo, `@codearena/sdk` game creator, custom ladders, future marketplace (85% creator share / 15% fee) | **`₦25,000/mo`** (`₦250,000/yr`) | **`$19.00/mo`** (`$190.00/yr`) |
| **Organizations** *(B2B)* | Universities, schools, bootcamps & hiring teams | Private Better Auth Organization arenas, automated tournament brackets, exam mode, cohort invites, CSV/API exports | **Custom Institutional** | **Custom Institutional** |

---

## 3. Locked-In Tech Stack & Turborepo Architecture

Built as a **Turborepo (`turbo.json`) + `pnpm`** monorepo:

- **Frontend (`apps/web`):** Next.js (App Router, TypeScript), Tailwind CSS, `shadcn/ui`, Monaco Editor (`@monaco-editor/react`), HTML5 Canvas 2D renderer.
- **Backend & Realtime (`apps/server`):** Hono REST API + WebSockets (`ws`) for live 1v1/3v3 match streaming + background 24/7 Ranked Ladder worker.
- **Database (`packages/db`):** PostgreSQL 16 + **Drizzle ORM** (via local `docker-compose.yml`).
- **Authentication & Email (`packages/auth`):** **Better Auth** (100% **passwordless Magic Link** plugin + **Organization** plugin for B2B) + **Nodemailer** (SMTP in production, local **Mailpit** in `docker-compose.yml`).
- **Game Engine (`packages/game-core`):** Pluggable `GamePlugin<TState, TAction, TFrame>` interface, deterministic seeded RNG, flagship game **`GridPulse`**, ELO rating calculator, and 3 built-in AI sparring opponents.
- **Isolated Code Sandbox (`packages/sandbox-runner`):** Executes untrusted **Python 3** and **JavaScript/TypeScript** bots in isolated workers with a hard **100ms per-tick timeout**, bounded memory, capped stdout, and blocked network/filesystem access (`SANDBOX_MODE=local | docker | microvm`).
- **Shared UI (`packages/ui`):** `shadcn/ui` primitives + Option C design tokens.

---

## 4. Flagship Game #1: `GridPulse` (Territory & Energy Control)

- **Arena:** 15 × 15 deterministic grid with 180-degree rotational symmetry (walls & Energy Orbs), 150 ticks max.
- **Actions:** `MOVE_N/S/E/W` (0 energy, move 1 tile & claim), `DASH_N/S/E/W` (2 energy, leap 2 tiles), `PULSE` (3 energy, claim 3×3 burst overwriting enemy tiles), `WAIT` (+1 energy up to cap of 6).
- **Training AI Opponents:** Tier 1 `Wanderer` · Tier 2 `Greedy Collector` · Tier 3 `Tactical Hunter`.
- **Win Condition:** Most controlled territory tiles at Tick 150 (tie-breaker: highest energy). Scales to 21×21 3v3 Squads with 64-byte JSON teammate signals in Phase 2.

---

## 5. Design System & Connected Player Flow

### Visual Identity — Option C: Editorial Stone + Signal Orange
Grounded in real developer products from Mobbin (**Cloudflare Workers**, **Laravel Cloud**, **Replit**):
- **Palette:** Warm Editorial Stone `#F7F6F3` background with subtle 40px drafting grid, Pure White `#FFFFFF` cards, hairline `#E5E5E0` borders, Stark Ink `#111111` primary actions, **Signal Orange `#F97316`** brand & Team A accent, **Cobalt `#2563EB`** Team B accent, **Emerald `#10B981`** live/orbs/wins, **Amber `#F59E0B`** Pro/ranks, **Rose `#E11D48`** losses/errors.
- **Typography:** `Space Grotesk` (Display) · `Inter` (UI/Body) · `JetBrains Mono` (Code, ELO, tabular HUD).
- **Navigation Shell:** Minimal 58px top utility bar (`CodeArena`, `⌘K` search, `5-Day Streak`, `+ New Bot`, `@handle` menu) + **Bottom-Center Floating Glassmorphic Dock** with 4 active Phase 1 tabs (`Overview | Studio | Arena | Ladder` + `▶ Play 1v1` CTA; `Courses` joins in Phase 3). Zero heavy left sidebar.

### Connected End-to-End User Flow
1. **Landing Page (`/`) — Play First:** Interactive 4-tab hero showcasing live `bot.py` + animated `GridPulse 1v1` canvas, platform specs, live top bots, game modes, courses, non-pay-to-win pricing, FAQ, and floating Magic Link modal.
2. **Passwordless Auth (`/sign-in` -> `/sign-in/sent`):** Email-only sign-in preserving anonymous Studio drafts in `localStorage` → Better Auth + Nodemailer Magic Link confirmation with live resend cooldown.
3. **3-Step Onboarding (`/onboarding`):** Step 1 Arena Handle & Badge (required) → Step 2 Primary Language & Skill Tier (language required, skill skippable) → Step 3 Primary Goal (`Compete`, `Learn`, or `Run a School/Team League` B2B path) & First Bot name.
4. **Rich Dashboard (`/dashboard`):** Live Esports Broadcast Ticker (`Spectate ->`), `Platinum II` Season Rank Crest & Progress Bar (`18 ELO to Platinum I`), Active Ladder Bot Loadout, **Live School / Org Tournament Banner** (`CS2026 Campus Coding Cup`), My Autonomous Bots, Daily Coding Quests (`LVL 14 · XP`), ELO Progression chart, and **Recent Matches with 1-click `Debug T84 ->`** jumping straight to the losing tick in Studio.
5. **2-Step Bot Studio (`/studio` -> `/studio/[gameSlug]/[botId]`):** Visual Game Catalog & Recent Bots Hub first → full interactive split-screen Monaco IDE + 15×15 `GridPulse` Canvas, `Test Build`, live `▶ Run Battle`, playback scrubber (`0.5x–4x`), seed randomizer, and synchronized Tick Console.
6. **2-Step Live Arena (`/arena` -> `/arena/match/[id]`):** Waiting Room & Mode Selector (`1v1 Ranked`, `1v1 Casual`, `Co-op & Team Match`, `Private Friend Lobby ARENA-7K2M`) with Ready-Check radar & Live Spectate → Live WebSocket Match Stage.
7. **24/7 Ranked Ladder (`/leaderboard` & `/replays/[id]`):** Top 3 Podium, language filters, searchable global rankings with avg tick latency, pinned player row, and shareable replays.

---

## 6. 5-Phase Roadmap

| Phase | Milestone | Key Deliverables |
| :--- | :--- | :--- |
| **Step 0 (Done)** | Blueprint & Design | Full docs, 14-section Option C design system, and interactive prototypes for all Phase 1 screens |
| **Phase 1 (Next)** | **MVP Launch** | Turborepo scaffold, Better Auth Magic Link + Nodemailer, Drizzle + Postgres, `GridPulse` 1v1 engine, Python/JS sandbox, Studio, Live 1v1 Lobbies, 24/7 ELO Ladder |
| **Phase 2** | **Multi-Mode** | `GridPulse 3v3` (21×21 + 64-byte team signals), Co-op vs AI Boss, 2nd game (`FlagHeist` CTF), Timed Coding Duels, Seasons & Rank Tiers |
| **Phase 3** | **Learning Hub** | 3 Interactive Skill Tracks (Autonomous Movement, Pathfinding BFS/A*, Adversarial AI/Minimax), Mission Validator inside Studio, XP & Certificates |
| **Phase 4** | **Creator Ecosystem** | `@codearena/sdk`, browser Creator Studio (`/create`), 4-stage automated validator (Determinism, Performance, Security, Smoke Test), Community Game Ladders |
| **Phase 5** | **SaaS Scale** | Stripe B2C Pro & B2B Org seat billing, Private School/Company Arenas, Tournament Brackets, CSV exports, Firecracker/gVisor MicroVM sandbox + Redis/BullMQ |

---

## 7. Complete Repository Index

### Design System (`design/`)
- [design/design.md](./design/design.md) — Complete 14-section Option C visual design specification
- [design/design.png](./design/design.png) — 2× Retina 14-section Figma-style design system poster

### Core Documentation (`docs/`)
- [01-phases-and-mvp.md](./docs/01-phases-and-mvp.md) — Detailed Phase 1–5 specs, schemas, Definition of Done & `GridPulse` rules
- [02-tech-stack-and-architecture.md](./docs/02-tech-stack-and-architecture.md) — Turborepo graph, Hono + WS, Drizzle ER schema, Better Auth + Nodemailer, sandbox security
- [03-ui-and-design-system.md](./docs/03-ui-and-design-system.md) — UI architecture & bottom-center floating dock rules
- [04-user-and-system-flows.md](./docs/04-user-and-system-flows.md) — Play-first onboarding, Magic Link auth, Live 1v1 & 24/7 Ladder diagrams
- [05-saas-and-monetization.md](./docs/05-saas-and-monetization.md) — Tier matrix, non-pay-to-win rule, Better Auth Orgs & Stripe plan
- [06-master-checklist.md](./docs/06-master-checklist.md) — Living progress checklist across Step 0 and Phases 1–5

### Screen Specifications & Prototypes (`docs/screens/`)
| Screen | Spec | Screenshots & Live HTML Prototypes |
| :--- | :--- | :--- |
| **Landing Page (`/`)** | [landing-page.md](./docs/screens/landing-page/landing-page.md) | [landing-page.png](./docs/screens/landing-page/landing-page.png) · [landing-page.html](./docs/screens/landing-page/landing-page.html) |
| **Auth — Sign-In (`/sign-in`)** | [sign-in.md](./docs/screens/auth/sign-in.md) | [sign-in.png](./docs/screens/auth/sign-in.png) · [sign-in.html](./docs/screens/auth/sign-in.html) |
| **Auth — Magic Link Sent (`/sign-in/sent`)** | [magic-link-sent.md](./docs/screens/auth/magic-link-sent.md) | [magic-link-sent.png](./docs/screens/auth/magic-link-sent.png) · [magic-link-sent.html](./docs/screens/auth/magic-link-sent.html) |
| **Onboarding Wizard (`/onboarding`)** | [onboarding.md](./docs/screens/onboarding/onboarding.md) | [onboarding.html](./docs/screens/onboarding/onboarding.html) · [Step 1](./docs/screens/onboarding/step-1-identity.png) / [Step 2](./docs/screens/onboarding/step-2-language-skill.png) / [Step 3](./docs/screens/onboarding/step-3-goal-bot.png) |
| **Dashboard (`/dashboard`)** | [dashboard.md](./docs/screens/dashboard/dashboard.md) | [Returning/Experienced](./docs/screens/dashboard/dashboard.png) · [First-Time User](./docs/screens/dashboard/dashboard-first-time.png) · [dashboard.html](./docs/screens/dashboard/dashboard.html) |
| **Studio (`/studio/*`)** | [studio.md](./docs/screens/studio/studio.md) | [Home (S01)](./docs/screens/studio/home/home.md) · [Problems & Practice (S02–05, S16)](./docs/screens/studio/problems/problems.md) · [My Bots, Wizard & Docs (S06–07, S19)](./docs/screens/studio/bots/bots.md) · [Bot IDE & Versions (S08–09, S11–13)](./docs/screens/studio/bot-ide/bot-ide.md) · [Batch Lab & Profiler (S10, S17, S20)](./docs/screens/studio/experiments/experiments.md) |
| **Live Arena (`/arena/*`)** | [arena.md](./docs/screens/arena/arena.md) | [Home (A01)](./docs/screens/arena/home/home.md) · [Config (A02–03)](./docs/screens/arena/configuration/configuration.md) · [Matchmaking & Private (A04–08)](./docs/screens/arena/matchmaking/matchmaking.md) · [Coding Duel (A09–10)](./docs/screens/arena/coding-duel/coding-duel.md) · [Bot Battle (A11–12)](./docs/screens/arena/bot-battle/bot-battle.md) · [Results & Review (A13–15)](./docs/screens/arena/results-and-review/results-and-review.md) |
| **Ranked Ladder (`/leaderboard/*`, `/u/[handle]`, `/matches`)** | [ladder.md](./docs/screens/ladder/ladder.md) | [Home & Rankings (L01–02, L16–17)](./docs/screens/ladder/home/home.md) · [Progression & Seasons (L03–05, L18)](./docs/screens/ladder/progression/progression.md) · [Automated Bot Ladder (L10–11)](./docs/screens/ladder/automated/automated.md) · [Public Profile & Privacy (L07, L12–13, L15)](./docs/screens/ladder/profile/profile.md) · [Pro Insights, History & Achievements (L06, L08–09)](./docs/screens/ladder/insights/insights.md) |
| **Monetization & Billing (`/pricing`, `/checkout`, `/settings/billing`, `/creator`, `/organizations`)** | [monetization.md](./docs/screens/monetization/monetization.md) | [Pricing (M02–03)](./docs/screens/monetization/pricing/pricing.md) · [Checkout (M07–10)](./docs/screens/monetization/checkout/checkout.md) · [Billing (M06, M11–16)](./docs/screens/monetization/billing/billing.md) · [Creator & Orgs (M18, M32–33)](./docs/screens/monetization/creator-and-orgs/creator-and-orgs.md) |
