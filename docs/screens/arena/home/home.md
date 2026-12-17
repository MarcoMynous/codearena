# Arena Screen A01 — Arena Homepage (`/arena`)

![Arena Homepage Preview](./home.png)

- **Route:** `/arena` (naturally vertically scrollable, `max-width: 1440px`, bottom-center floating dock visible)
- **Live Prototype:** [home.html](./home.html)
- **Parent Spec:** [arena.md](../arena.md)

## Structure (Top to Bottom)
1. **Top Utility Bar (`60px`):** Brand, `Search anything... ⌘K`, Streak, `+ New`, Notifications, `@alex_dev`.
2. **Arena Editorial Header:** `SEASON 01 / COMPETE` · **The Arena.** · *"Your algorithms. Your opponents. Your reputation."* + live platform telemetry pills (`248 online`, `12 live matches`, `36 searching` — real data only in production).
3. **Featured Competitive Banner:** *"Make every line count."* with `Quick Match` + `How It Works` and subtle geometric drafting-grid artwork.
4. **Two Equal Primary Competition Cards (50/50):**
   - **Coding Duels** (Signal Orange `#F97316`, miniature code editor preview, `Silver II · 1,240 ELO`, `Enter Coding Arena` + `How Coding Duels Work`).
   - **Bot Battles** (Cobalt `#2563EB`, miniature `GridPulse` grid, `Gold III · 1,380 ELO · 2 bots ready`, `Enter Bot Arena` + `Explore Games`).
5. **Competition Formats Row (3 Cards):** `Ranked` (ELO +/-), `Casual` (Zero rating pressure), `Private` (Room codes & shareable links, unranked by default).
6. **Explore Programming Games:** `GridPulse` (`LIVE · 1v1 Territory & Energy Control`) + clearly gated upcoming `GamePlugin` concepts (`FlagHeist`, `Swarm Defense`, `Maze Runner`).
7. **Live Competitive Matches & Create/Join Private Room:** Public spectating cards + quick `Create Private Room` / `Join Room Code` strip.
8. **Upcoming Tournaments & Competition Rules / Fair Play (`A16`):** Public cups + School/Org leagues + clear summary of Ranked AI prohibition vs Studio practice AI allowance.
9. **Persistent Background Queue Bar (Conditional):** Floats cleanly above the bottom dock when the player has an active matchmaking request while browsing.
