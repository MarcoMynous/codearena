# Personal Rank Progression & Competitive Seasons (`L03`, `L04`, `L05`, `L18`)

## Routes Covered
- `/leaderboard/progression` (`L03` — Rating History & Division Progress)
- `/leaderboard/seasons` (`L05` — Season Archive)
- `/leaderboard/seasons/[id]` (`L04` / `L18` — Season Overview, Milestones & Results)

## Key Features
1. **Independent Pool Selector:** Switch between `Coding Duels`, `GridPulse Live Ranked`, and `GridPulse Automated` — never plots unrelated games on one curve.
2. **Authoritative Rating History Chart:** Time filters (`7d`, `30d`, `90d`, `Season`, `All Time`) plotting immutable `rating_events` with exact match tooltips (`1,216 → 1,240 · +24 ELO`).
3. **Division Progress & Geometric Rank Hierarchy:** Progress bar clamped `[0, 1]` using centralized `rank_thresholds`, plus reusable SVG emblems from `Bronze` through `Legend`.
4. **3-Month Competitive Seasons (`Season 01 — Genesis`) & Archive:** Shows persistent underlying skill ratings across seasons, seasonal milestones, and immutable archived snapshots.
