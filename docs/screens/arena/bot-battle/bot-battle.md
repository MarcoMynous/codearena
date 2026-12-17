# Arena Screens A11 & A12 — Live Bot Battle Stage (`/arena/match/[matchId]`)

![Live Bot Battle Stage Preview](./bot-battle.png)

- **Route:** `/arena/match/[matchId]` (Immersive viewport layout — bottom floating dock **hidden**; players observe their locked autonomous algorithms competing)
- **Live Prototype:** [bot-battle.html](./bot-battle.html)
- **Parent Spec:** [arena.md](../arena.md)

## Structure & Integrity Rules
1. **Top Battle HUD (`64px`):**
   - **Team A (Signal Orange `#F97316`):** `Territory Hunter v3` (`@alex_dev · Python · LOCKED`), Territory `84`, Energy pips `4/6`.
   - **Center:** `TICK 124 / 150`, `GRIDPULSE 1V1 RANKED`, authoritative server WebSocket status.
   - **Team B (Cobalt `#2563EB`):** `GridMaster v2` (`@bytehunter · TypeScript · LOCKED`), Territory `112`, Energy pips `3/6`.
2. **Primary Visual Stage (Large 15×15 `GridPulse` HTML5 Canvas):**
   - Renders authoritative server frames only (simulation tick frequency decoupled from 60 FPS visual interpolation).
   - Shows walls, pulsing Emerald Energy Orbs, Team A Orange vs Team B Cobalt territory, bot markers, and expanding `PULSE` rings.
3. **Collapsible Live Telemetry Panel:**
   - Displays permitted public events only (`[T124] Team A: MOVE_E`, `[T124] Team B: PULSE (+6 tiles)`). Never exposes opponent source code or private state.
4. **Read-Only Viewing Controls:**
   - No manual bot steering, no code edits, no authoritative pause during ranked matches. Viewing-only toggles: Fullscreen, Telemetry toggle, Visual Effects toggle, Sound toggle.
