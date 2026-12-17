# Arena Screens A09 & A10 — Live Coding Duel Workspace & Judge (`/arena/match/[matchId]`)

![Live Coding Duel Workspace Preview](./coding-duel.png)

- **Route:** `/arena/match/[matchId]` (Immersive viewport layout — bottom floating dock **hidden**, replaced by competitive HUD + resizable panels)
- **Live Prototype:** [coding-duel.html](./coding-duel.html) (interactive `Run Code` vs `Submit Code` with live judging lifecycle animation `SUBMITTED -> QUEUED -> RUNNING TESTS -> ACCEPTED`)
- **Parent Spec:** [arena.md](../arena.md)

## Immersive Workspace Layout
1. **Top Competitive HUD (`62px`):**
   - **Left (Current Player):** `@alex_dev · Silver II (1,240)` + official best progress bar (`8/12 tests passed`).
   - **Center (Server-Synchronized Status):** `TIME REMAINING · 12:48` (`JetBrains Mono`), `RANKED STANDARD DUEL`, WebSocket sync indicator.
   - **Right (Opponent Live Progress):** `@algorithmist · Silver II (1,268)` + live authorized progress (`6/12 tests · Judging...`). Never reveals opponent code or hidden tests.
2. **Left Panel (Resizable Problem Statement):**
   - Tabs: `Description` | `Rules` | `My Submissions`.
   - Challenge: **Shortest Path in a Grid** (`Medium`, `1000ms / 256MB`), input/output format, code-formatted examples, constraints. Zero editorial hints or AI assistants during ranked play.
3. **Right Top Panel (Monaco Code Editor):**
   - `solution.py`, `Python 3.12`, autosave indicator (`All changes saved`), match-scoped draft storage (never leaks drafts across matches).
4. **Right Bottom Panel (Test Cases / Custom Input / Output / Submissions + Judge Status):**
   - Clear separation between **`Run Code`** (secondary button — executes visible sample/custom tests, no rating impact) and **`Submit Code`** (Signal Orange primary button — creates immutable server-timestamped official submission with rate-limit cooldown & idempotency key).
   - Live Judge Status strip showing real transitions: `SUBMITTED -> QUEUED -> RUNNING TESTS (12/12) -> ACCEPTED`.
