# Arena Screens A02 & A03 — Competition Configuration (`/arena/duels` & `/arena/battles`)

![Arena Configuration Preview](./configuration.png)

- **Routes:** `/arena/duels` (A02 Coding Duel Config) and `/arena/battles` (A03 Bot Battle Config)
- **Live Prototype:** [configuration.html](./configuration.html) (switch between Coding Duel and Bot Battle configuration live)
- **Parent Spec:** [arena.md](../arena.md)

## A02 — Coding Duel Configuration (`/arena/duels`)
- **Two-Column Desktop Layout:**
  - **Left Column:** Competition Format (`Ranked`, `Casual`, `Private`), Duel Type (`Standard Duel — 20 min` active; `Blitz`, `Optimization`, `Debugging` gated for future phases), Language (`Python 3`, `JavaScript`, `TypeScript`), and Adaptive Ranked Notice (*"Ranked challenges are selected automatically to ensure fair and balanced competition"*).
  - **Right Sticky Summary Card:** Live summary of Mode, Format, Language, Duration (`20m`), Difficulty (`Adaptive`), Current Rating (`Silver II · 1,240 ELO`), Fair-Play AI policy acknowledgement, and `Find an Opponent ->` CTA.

## A03 — Bot Battle Configuration (`/arena/battles`)
- **Structured Selection:**
  1. **Select Game:** `GridPulse` (`1v1 Territory & Energy Control`, Gold III · 1,380 ELO).
  2. **Select Competition Format:** `Ranked`, `Casual`, `Private`.
  3. **Select Eligible Autonomous Bot & Version Locking:**
     - Validated bots (`Territory Hunter · Python · Deployed v3 · Validated`) can enter matchmaking and display `"Territory Hunter v3 — Locked for this competition."`
     - Unvalidated drafts (`Energy Collector · TypeScript · Draft v2 · Validation required`) cannot queue and display a direct `Open in Studio ->` button.
     - Server enforces immutable version snapshots so Studio edits never affect active matches.
