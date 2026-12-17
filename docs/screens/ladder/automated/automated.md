# Automated Bot Ladder & Entry Management (`L10`, `L11`)

## Routes Covered
- `/leaderboard/bots/[gameSlug]` (`L10` — Automated Bot Leaderboard)
- `/leaderboard/bots/manage` (`L11` — Persistent Entry Management)

## Key Features
1. **Persistent Automated Entry (`L11`):** One active automated slot per player per game across **Free, Pro, and Creator** (membership-independent scheduling). Displays active version (`Territory Hunter v3`), separate automated rating (`1,450 ELO · Gold II`), status (`Active` / `Paused`), and last scheduled battle.
2. **Explicit Version Replacement (`v3 → v4`):** Validates compatibility, preserves persistent rating & competitive identity, and keeps already-scheduled matches locked to `v3`.
3. **Pause / Resume Controls:** Stops future scheduling cleanly while letting committed matches finish.
4. **Automated Leaderboard (`L10`) & Recent Results Feed:** Shows top GridPulse automated entries (`#1 GridMaster v7 · 2,840`, `#2 Territory Hunter v4 · 2,796`) and recent offline results linking straight to `Watch Replay` and `Debug in Studio`.
