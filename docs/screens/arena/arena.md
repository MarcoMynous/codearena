# Master Screen Spec — The Arena (`/arena/*`)

The **Arena** is CodeArena's interconnected multiplayer competition ecosystem covering both **Coding Duels** (Programmer vs. Programmer) and **Autonomous Bot Battles** (Algorithm vs. Algorithm — flagship game `GridPulse`) with equal prominence, independent ELO ratings, and zero pay-to-win mechanics.

**Core Arena Loop:** `Choose Competition -> Find Opponent -> Compete -> Receive Results -> Review Performance -> Improve in Studio -> Compete Again`

---

## 1. Confirmed Product Decisions (Authoritative)

| Feature | Confirmed Rule |
| :--- | :--- |
| **Standard Coding Duel Winner** | First fully accepted solution wins (by authoritative server-received submission timestamp, never worker finish time) |
| **Opponent Visibility** | Live test-case progress (`6/12`) and public submission status (`Writing`, `Judging`, `Accepted`); never opponent source code or hidden test inputs |
| **Submissions** | Multiple official submissions allowed with server-enforced rate limits & idempotency keys |
| **Matchmaking** | Background matchmaking persists across routes (`Dashboard`, `Studio`, `Ladder`) with a global queue pill and global Ready-Check overlay |
| **Private Competitions** | Shareable invitation links + 6-character room codes (`ARENA-7K2M`), unranked by default |
| **AI Policy** | Prohibited in Ranked Coding Duels; permitted in Studio practice |
| **Bot Version Locking** | Selected bot version is snapshotted and immutable once matched; Studio drafts remain separate |
| **Ranking System** | Independent ELO for Coding Duels, GridPulse, and each future game; separate Account XP |

---

## 2. Arena Screen Inventory & Subfolders

| Folder | Screens Covered | Routes | Prototype & Preview |
| :--- | :--- | :--- | :--- |
| **[home/](./home/home.md)** | `A01` Arena Homepage, `A16` Rules & Fair Play | `/arena`, `/arena/rules` | [home.html](./home/home.html) · [home.png](./home/home.png) |
| **[configuration/](./configuration/configuration.md)** | `A02` Coding Duel Config, `A03` Bot Battle Config | `/arena/duels`, `/arena/battles` | [configuration.html](./configuration/configuration.html) · [configuration.png](./configuration/configuration.png) |
| **[matchmaking/](./matchmaking/matchmaking.md)** | `A04` Radar Queue, `A05` Ready Check, `A06`–`A08` Private Rooms | `/arena/queue/[id]`, `/arena/private/*` | [matchmaking.html](./matchmaking/matchmaking.html) · [matchmaking.png](./matchmaking/matchmaking.png) |
| **[coding-duel/](./coding-duel/coding-duel.md)** | `A09` Live Coding Duel Workspace, `A10` Submission Judge | `/arena/match/[matchId]` | [coding-duel.html](./coding-duel/coding-duel.html) · [coding-duel.png](./coding-duel/coding-duel.png) |
| **[bot-battle/](./bot-battle/bot-battle.md)** | `A11` Live Bot Battle Stage, `A12` Match Finalization | `/arena/match/[matchId]` | [bot-battle.html](./bot-battle/bot-battle.html) · [bot-battle.png](./bot-battle/bot-battle.png) |
| **[results-and-review/](./results-and-review/results-and-review.md)** | `A13` Victory/Defeat/Draw, `A14` Solution Review, `A15` Bot Replay | `/arena/match/[id]/results`, `/review`, `/replays/[id]` | [results-and-review.html](./results-and-review/results-and-review.html) · [results-and-review.png](./results-and-review/results-and-review.png) |

*(Expansion screens `A17–A21`: Public Spectator Lobby `/arena/spectate`, Tournament Discovery & Brackets, and 3v3 Team Lobbies plug cleanly into this exact route hierarchy.)*

---

## 3. Official Judging, Scoring & Rating Rules

### Standard Coding Duel Winning Rules
1. **First Accepted Wins:** Earliest valid server-received submission passing 100% of official test cases wins. If Player A submits at `08:24` and Player B at `08:27`, and B finishes judging first, the match enters `FINALIZING` until A's earlier submission resolves.
2. **Time-Expired Fallback:** Compare highest weighted official test-case score; tie-breaker is earliest timestamp achieving that best score; 0–0 is a Draw.
3. **Verdicts:** `Accepted`, `Wrong Answer`, `Compilation Error`, `Runtime Error`, `Time Limit Exceeded`, `Memory Limit Exceeded`, `Output Limit Exceeded`, `Judge Error` (retried/invalidated, never penalizes player).
4. **Match Lifecycle:** `CREATED -> READY_CHECK -> ACTIVE -> FINALIZING -> COMPLETED` (idempotent ELO & XP updates).

### Server-Authoritative ELO Formula
- Expected score: $E_A = \frac{1}{1 + 10^{(R_B - R_A)/400}}$
- Rating update: $R'_A = R_A + K(S_A - E_A)$ ($S_A \in \{1, 0.5, 0\}$; calculated once server-side for eligible ranked matches only).

---

## 4. Technical Stack & Next.js Component Architecture

- **Frontend (`apps/web`):** Next.js App Router, Tailwind CSS, `shadcn/ui`, `motion/react` (`useReducedMotion`), `lucide-react`, `@monaco-editor/react`, `react-resizable-panels`, `recharts`, HTML5 Canvas 2D.
- **Realtime (`apps/server`):** Single shared WebSocket connection per authenticated session managed by an app-shell `QueueProvider` (events: `QUEUE_JOINED`, `OPPONENT_FOUND`, `READY_UPDATED`, `MATCH_STARTED`, `SUBMISSION_QUEUED`, `JUDGING_PROGRESS`, `OPPONENT_PROGRESS`, `GAME_FRAME`, `MATCH_FINALIZING`, `MATCH_COMPLETED`).
- **Layout Split:**
  - **Browsing pages** (`home`, `configuration`, `results-and-review`) are naturally vertically scrollable (`max-width: 1440px`) with the **Bottom-Center Floating Dock** visible.
  - **Immersive competition pages** (`coding-duel`, `bot-battle`) hide the floating dock and use full-viewport resizable/independently scrollable panels with a dedicated competitive HUD.
