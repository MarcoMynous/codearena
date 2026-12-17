# CodeArena — Comprehensive Studio Specification (`S01–S20`)

> **Design System:** Option C — Editorial Stone (`#F7F6F3`) + Signal Orange (`#F97316`) + Cobalt (`#2563EB`) + Ink (`#111111`)
> **Core Learning Loop:** `Learn → Develop → Test → Analyze → Improve → Compete`

---

## 1. Studio Product Philosophy & Boundaries

Studio is CodeArena's interconnected development and experimentation workspace supporting **Problem Solving** (Coding Duels preparation) and **Bot Development** (Autonomous Bot Battles) with **equal prominence**.

| Dimension | Player Studio (`/studio/*`) | Arena (`/arena/*`) | Creator Studio (`/creator/*`) |
| :--- | :--- | :--- | :--- |
| **Core Action** | Practise problems & develop bots | Compete in live ranked/casual matches | Author & publish entire programming games |
| **Pace & Rules** | Self-paced, editable drafts | Timed competitions, immutable submissions | SDK validation & publishing pipeline |
| **Ratings** | Never alters official ELO | Updates Coding Duel / Bot Battle ELO | Engagement & future marketplace revenue |
| **AI Assistance** | Progressive hints first; full explanation on request | **Strictly prohibited** in ranked duels | Game-balance QA diagnostics |
| **Access Tier** | Free (core) · Pro (expanded AI & batch experiments) | Free (full fair play) | Creator membership |

### Confirmed Product Decisions
- **Equal Homepage Prominence:** Problem Solving and Bot Development receive identical visual weight on `/studio`.
- **Progressive AI Coaching:** Level 1 (Conceptual) → Level 2 (Algorithmic) → Level 3 (Implementation) → Level 4 (Full Explanation on explicit request). Never silently rewrites user code.
- **Browser IDE + Source Import/Export:** Full browser Monaco workspace with `bot.py` / `bot.js` / `bot.ts` import and free source export.
- **Built-In Version Control:** Distinguishes `Editable Draft` vs `Immutable Checkpoint` vs `Validated Version` vs `Deployed Version` vs `Locked Match Version`.
- **Ordinary vs Batch Simulations:** Single seeded practice simulations are Free; expanded multi-scenario batch experiments (`v3` vs `v4` across 100 matched scenarios) belong to Pro/Creator.
- **Educational Priorities:** Curated Problem Library and GridPulse Game Documentation ship first; formal Learning Paths (`S14`) and community problem publishing follow later.
- **Never Pay-to-Win:** Free users can develop, validate, and deploy competitive bots on identical 100ms sandbox budgets.

---

## 2. Complete Screen Inventory (`S01–S20`) & Subfolder Map

| Folder | Screen IDs | Routes Covered | Spec & Interactive Prototype |
| :--- | :---: | :--- | :--- |
| `home/` | `S01` | `/studio` (Studio Homepage — Equal Problem Solving & Bot Dev cards, Continue Working, Recommended Problems, Practice Progress, My Bots, AI Intelligence, Docs) | [home.md](file:///Users/marco/Desktop/software/code-arena/docs/screens/studio/home/home.md) · [home.html](file:///Users/marco/Desktop/software/code-arena/docs/screens/studio/home/home.html) · [home.png](file:///Users/marco/Desktop/software/code-arena/docs/screens/studio/home/home.png) |
| `problems/` | `S02`, `S03`, `S04`, `S05`, `S15`, `S16` | `/studio/problems`, `/studio/problems/[slug]`, `/studio/submissions` (Curated Problem Library, Resizable Practice IDE, 4-Level Progressive Hints, Run vs Submit Verdicts, Contextual AI Coach Panel) | [problems.md](file:///Users/marco/Desktop/software/code-arena/docs/screens/studio/problems/problems.md) · [problems.html](file:///Users/marco/Desktop/software/code-arena/docs/screens/studio/problems/problems.html) · [problems.png](file:///Users/marco/Desktop/software/code-arena/docs/screens/studio/problems/problems.png) |
| `bots/` | `S06`, `S07`, `S19` | `/studio/bots`, `/studio/bots/new`, `/studio/docs/[gameSlug]` (My Bots Library with allowances & import/export, 4-Step Create Bot Wizard, GridPulse Game Documentation) | [bots.md](file:///Users/marco/Desktop/software/code-arena/docs/screens/studio/bots/bots.md) · [bots.html](file:///Users/marco/Desktop/software/code-arena/docs/screens/studio/bots/bots.html) · [bots.png](file:///Users/marco/Desktop/software/code-arena/docs/screens/studio/bots/bots.png) |
| `bot-ide/` | `S08`, `S09`, `S11`, `S12`, `S13`, `S18` | `/studio/[gameSlug]/[botId]` (Focused Bot IDE, Draft vs Deployed indicator, 15×15 GridPulse Canvas, Seeded Simulations, Tick Inspector `T084`, Version Diffs, Validation & Explicit Deployment) | [bot-ide.md](file:///Users/marco/Desktop/software/code-arena/docs/screens/studio/bot-ide/bot-ide.md) · [bot-ide.html](file:///Users/marco/Desktop/software/code-arena/docs/screens/studio/bot-ide/bot-ide.html) · [bot-ide.png](file:///Users/marco/Desktop/software/code-arena/docs/screens/studio/bot-ide/bot-ide.png) |
| `experiments/` | `S10`, `S17`, `S20` | `/studio/experiments`, `/studio/experiments/[id]` (Pro Batch Simulation Lab, Paired `v3` vs `v4` Statistical Report, Algorithm Latency Profiler, Experiment History, Regional Pro Upgrade) | [experiments.md](file:///Users/marco/Desktop/software/code-arena/docs/screens/studio/experiments/experiments.md) · [experiments.html](file:///Users/marco/Desktop/software/code-arena/docs/screens/studio/experiments/experiments.html) · [experiments.png](file:///Users/marco/Desktop/software/code-arena/docs/screens/studio/experiments/experiments.png) |

---

## 3. Architecture Summary (Backend, Execution & Persistence)

### Execution Context Isolation
The Hono backend (`apps/server`) explicitly separates execution contexts so practice workloads never disrupt ranked competitions:
- `PRACTICE_RUN` / `PRACTICE_SUBMISSION` (isolated judge, never updates ELO)
- `PRACTICE_SIMULATION` / `BATCH_EXPERIMENT` (durable BullMQ queue when scaled, atomic `usage_allowances` reservation)
- `BOT_VALIDATION` (fingerprinted smoke test before deployment eligibility)
- `RANKED_SUBMISSION` / `RANKED_BATTLE` (strictly isolated, AI coaching server-blocked during active ranked duels)

### Domain Models (`packages/db`)
- **Practice:** `problems`, `problem_versions`, `problem_test_cases`, `problem_test_groups`, `practice_drafts`, `practice_submissions`, `practice_execution_results`, `learning_progress`
- **Bots & Versions:** `bot_projects`, `bot_drafts`, `bot_versions`, `bot_validation_runs`, `bot_deployments`
- **Simulations & Experiments:** `simulation_runs`, `simulation_artifacts`, `simulation_frames`, `simulation_events`, `experiments`, `experiment_runs`, `experiment_results`, `editor_preferences`

### Draft Persistence & Concurrency
- **Local Recovery:** IndexedDB (`idb`) stores `(userId, entityId, version, language, source, draftRevision, lastSyncedRevision)` for offline resilience.
- **Server Persistence:** Optimistic revision checks prevent multi-tab overwrites and surface explicit conflict resolution (`Keep local`, `Load server`, `Compare`).

### Arena & Dashboard Deep-Link Integration
- **From Arena Bot Replay:** `/studio/gridpulse/[botId]?match=[matchId]&tick=84` opens the exact immutable version and jumps Tick Inspector straight to Tick 84.
- **From Completed Duel:** `Retry in Studio` loads an editable copy of the user's submission (for public/retired problems only).
- **To Arena:** After explicit `Confirm Deployment`, Studio offers `Enter Arena` carrying the deployed version reference without auto-queuing.
