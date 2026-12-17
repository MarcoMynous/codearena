# Bot Development IDE (`S08`, `S09`, `S11`, `S12`, `S13`) — `/studio/[gameSlug]/[botId]`

## Purpose
Dedicated viewport-based autonomous bot laboratory combining Monaco source editing, live 15×15 `GridPulse` Canvas 2D simulation, seeded opponent testing, Tick Inspector debugging, immutable version control, and explicit validation/deployment.

## Key Panels & Interactive Modals
1. **Focused Toolbar:** `← My Bots`, Bot Name (`Territory Hunter`), explicit state badge (`Editing Draft v4 · Ranked deployment: v3`), truthful save indicator, Layout Presets (`Balanced`, `Code Focus`, `Sim Focus`), `Docs`, `Versions (S12)`, `Validate`, and `Deploy Bot (S13)`.
2. **Source Editor (Left):** Monaco Editor with `bot.py` (`decide(state)`), syntax highlighting, import/export, and bottom **Simulation Config (`S09`)** (`Opponent: Tactical Hunter`, `Seed: 482910`, `Randomize`, `▶ Run Simulation`).
3. **Live 15×15 GridPulse Canvas (Top-Right):** Signal Orange vs Cobalt territories, walls, pulsing Emerald energy orbs, `PULSE` waves, 6-pip energy meters, and Playback Controls (`Play/Pause`, `Step`, `0.5×–4×`, `Timeline Scrubber`).
4. **Tick Inspector & Console (`S11`, Bottom-Right):** Synchronized with timeline (`T084`) showing exact bot state JSON, chosen action (`PULSE`), validity, decision latency (`3.1 ms`), and filterable execution logs.
5. **Version History & Diff Modal (`S12`):** Immutable checkpoints (`v1–v4`), Monaco side-by-side diff preview, and safe `Restore to Draft` (never overwrites history or auto-deploys).
6. **Validation & Explicit Deployment Modal (`S13`):** Fingerprinted smoke checks (`Build`, `Interface`, `Actions`, `100ms Cap`) + explicit `Confirm Deployment` noting that queued/active Arena matches retain their locked version.
