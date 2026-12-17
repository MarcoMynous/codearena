# Screen Spec — Landing Page (`/`)

![CodeArena Landing Page Preview](./landing-page.png)

- **Route:** `/` (Public, SSR/SSG with live Top Ranked Bots revalidation)
- **Live Interactive Prototype:** [landing-page.html](./landing-page.html)
- **Design System:** Option C — Editorial Stone (`#F7F6F3`) + Signal Orange (`#F97316`) + Ink (`#111111`) (see [design.md](../../../design/design.md))
- **Mobbin Reference Architecture:** Cloudflare Workers (interactive tabbed code + live showcase hero), Laravel Cloud (hairline stone cards & ink CTAs), Replit (floating Magic Link auth modal over blurred live screen)

---

## 1. Purpose & Conversion Goal

The Landing Page is CodeArena's **Play-First** entry point. Within 5 seconds, a developer should:
1. **See** autonomous Python/JS code driving real-time movement on a 2D grid (`GridPulse 1v1`).
2. **Understand** the full ecosystem (Training Ground → Live 1v1/3v3 → 24/7 ELO Ladder → Courses → Community Game Creator).
3. **Click** `Launch Training Ground ->` to run a bot immediately in `/studio` **without** hitting a password wall—or trigger the floating **Better Auth Magic Link** modal to sign in effortlessly.

---

## 2. Section-by-Section Breakdown

### Section 1 — Sticky Glassmorphic Top Navigation (`<header>`)
- **Height & Surface:** `60px`, sticky top, `rgba(247, 246, 243, 0.88)` with `backdrop-filter: blur(12px)` and `1px solid #E5E5E0` bottom border.
- **Left:** Geometric 4-diamond Signal Orange & Ink logo + `CodeArena` (`Space Grotesk` 700, `19px`).
- **Center:** White pill container (`#FFFFFF`, `1px solid #E5E5E0`, `rounded-full`) with links: `Arena`, `Modes`, `Courses`, `Pricing`, `FAQ`.
- **Right:** Ghost `Sign in` button + Signal Orange pill `Start coding` button.
- **Mobile (`< 960px`):** Center pill collapses; brand + `Sign in` / `Start coding` stay cleanly aligned.

---

### Section 2 — Hero & Interactive 4-Tab Split Showcase (`#arena`)
- **Top Live Badge:** White pill with pulsing `#10B981` emerald dot: `SEASON 1 LIVE · 1V1 & 3V3 AUTONOMOUS ARENAS`.
- **Headline (`H1`):** `Code bots that compete 24/7` (`Space Grotesk` 700, `clamp(38px, 5.2vw, 56px)`, `-0.03em` tracking, `24/7` in `#F97316`).
- **Lead Subcopy:** *"Write autonomous movement logic from the ground up in Python or JavaScript. Test against AI in 10 seconds, battle live opponents, and climb the global ELO ladder."*
- **Primary CTAs:**
  - Primary: Signal Orange pill `Launch Training Ground ->` (routes to `/studio` in Play-First mode).
  - Secondary: White bordered `Watch Live Ladder` (smooth-scrolls to `#ladder` / routes to `/leaderboard`).
- **Interactive Showcase Card (`1.55fr / 1fr` desktop grid, `16px` radius, `1px solid #E5E5E0`):**
  - **Left Stage (2-pane split on `#F7F6F3`):**
    1. **Code Pane:** Syntax-highlighted `JetBrains Mono` viewer (`bot.py`, `squad.py`, `ladder.ts`, `sandbox.config.json`) with emerald `● Sandbox Ready` status indicator.
    2. **Live Animated `GridPulse 1v1` Canvas:** HTML5 Canvas running a live autonomous simulation—Team A (`#F97316` Orange) vs Team B (`#2563EB` Cobalt), pulsing Emerald (`#10B981`) Energy Orbs, expanding `PULSE` shockwave rings, live `TICK 001/150` counter, `Pause/Play` button, and live dual-color territory tug-of-war bar.
  - **Right Feature Switcher (4 Vertical Tabs):**
    - Active tab gets `3px solid #F97316` left border and `#FFF7ED` tinted fill.
    - Tabs: `1v1 Autonomous Arena (LIVE)`, `3v3 Team Signals (SQUADS)`, `24/7 ELO Ladder (RANKED)`, `Python & JS Sandbox (100ms)`.
    - Clicking any tab smoothly swaps the displayed code snippet.

---

### Section 3 — Platform Telemetry & Spec Strip
4-column horizontal bento row directly beneath the showcase:
1. `100ms` — Hard per-tick sandbox timeout
2. `100%` — Deterministic seeded replays
3. `Python & JS` — First-class starter templates
4. `0 Passwords` — Better Auth Magic Link sign-in

---

### Section 4 — Live Top Ranked Bots Ticker (`#ladder`)
- Full-width crisp white bar (`12px` radius, `1px solid #E5E5E0`) displaying live top-3 ladder leaders fetched from `GET /api/leaderboard?limit=3`:
  - `#1 NovaBot · 1,940 ELO · PYTHON` (amber `#1` medal tag)
  - `#2 AlphaPulse v4 · 1,842 ELO · PYTHON`
  - `#3 GridStriker · 1,795 ELO · JS`
- Right-aligned secondary button: `View full ladder ->`.

---

### Section 5 — How It Works ("PLAY FIRST, SIGN UP LATER")
3-column responsive card grid (`gap: 18px`) with subtle `-2px` hover elevation:
1. **`01 / TRAIN` — Iterate in the Bot Studio:** Monaco IDE (Python/JS), 3 built-in AI sparring opponents (`Wanderer`, `Greedy Collector`, `Tactical Hunter`), scrubbable 2D replay.
2. **`02 / COMPETE` — Live 1v1, 3v3 & 24/7 Ladder:** Private lobby room codes over WebSockets + automated background ranked ladder.
3. **`03 / EXPAND` — Learn & Create New Games:** Guided pathfinding/AI courses + `@codearena/sdk` Community Game Creator.

---

### Section 6 — Competitive Modes Showcase (`#modes`)
2×2 responsive card grid highlighting the pluggable `GamePlugin` ecosystem across Phases 1–4:
- **GridPulse 1v1 (Phase 1 · Live):** 15×15 grid, 150 ticks, `MOVE` / `DASH` / `PULSE` / `WAIT`.
- **3v3 Squads & FlagHeist (Phase 2 · Teams):** 21×21 grid, 6 bots, 64-byte JSON team signals + Capture the Flag.
- **Timed Coding Duels (Phase 2 · Speed):** 10-minute live 1v1 algorithm races (Fastest / Golf / Performance).
- **Community Game Creator (Phase 4 · Creators):** Browser studio with `@codearena/sdk` and 4-stage determinism validation.

---

### Section 7 — Interactive Skill Tracks Preview (`#courses`)
3-column card grid previewing Phase 3's interactive curriculum:
- **Track 01 (`FREE TRACK`):** Autonomous Movement (5 Missions · Beginner)
- **Track 02 (`PRO TRACK`):** Pathfinding & Search — BFS, Dijkstra, A*, Flood Fill (5 Missions · Intermediate)
- **Track 03 (`PRO TRACK`):** Adversarial & Multi-Agent AI — Voronoi, Minimax, 3v3 roles (5 Missions · Advanced)

---

### Section 8 — Non-Pay-to-Win Pricing (`#pricing`)
3-column pricing grid explicitly stating *"Paid plans never grant extra CPU time, extra energy, or in-match advantages"*:
- **Free (`$0/mo`):** Unlimited Training Ground & public 1v1, 3 bots, 1 active ladder slot, Track 1 free.
- **Pro (`$15/mo`, highlighted `#F97316` border + `POPULAR` badge):** Unlimited bots & version history, unlimited replays/heatmaps/tick profiling, all courses, private rooms.
- **Organizations & Edu (`$99/mo`, stark `#111111` CTA):** Private school/bootcamp/hiring arenas, tournament brackets, CSV exports, Better Auth Org invites.

---

### Section 9 — Developer FAQ Accordion (`#faq`)
Interactive expandable Q&A covering:
1. Untrusted code sandbox safety (100ms timeout, disabled network/fs, isolated workers).
2. Passwordless Better Auth Magic Link + Nodemailer flow.
3. Non-pay-to-win competitive fairness guarantee.

---

### Section 10 — Final Conversion Banner & Multi-Column Footer
- **High-Contrast Ink Banner (`#111111` surface, `16px` radius):** *"Ready to deploy your first autonomous bot?"* paired with a Signal Orange `Launch Training Ground ->` CTA.
- **4-Column Editorial Footer (`#FFFFFF`):** Brand summary + `Platform`, `Developers`, and `Organizations` link columns + bottom runtime/auth metadata bar.

---

### Overlay — Floating Better Auth Magic Link Modal
- Triggered by `Sign in` or `Start coding` without leaving the page.
- Centered `#FFFFFF` card (`max-width: 400px`, `16px` radius, `Modal` shadow) over `rgba(17,17,17,0.28)` + `backdrop-filter: blur(6px)`.
- Single email input (`alex@codearena.dev`), stark `#111111` `Send Magic Link ->` CTA, instant emerald confirmation state, zero password fields.

---

## 3. Animations & Motion Specs

| Element | Animation | Timing |
| :--- | :--- | :--- |
| Hero badge, H1, subcopy, showcase | Staggered `fadeUp` (`translateY(14px) -> 0`) | `550ms cubic-bezier(0.16, 1, 0.3, 1)`, `80ms` stagger |
| Live season dot | `pulseDot` scale + opacity pulse | `2s infinite ease-in-out` |
| `GridPulse` hero canvas | Autonomous tick loop + expanding `PULSE` rings + smooth score bar transitions | `320ms/tick`, `200ms` bar ease |
| Showcase tab switch | Background tint & `3px` orange left-bar transition | `180ms ease` |
| Feature & mode cards | Hover lift `translateY(-2px)` + soft shadow | `200ms ease` |
| Magic Link modal | Backdrop blur + `fadeUp` card entrance | `220ms ease` |

---

## 4. Responsive Breakpoints

- **Desktop (`>= 960px`):** Full 2-column showcase (`1.55fr / 1fr`), 4-column spec strip, 3-column feature/course/pricing grids, 4-column footer.
- **Tablet (`640px – 959px`):** Showcase stacks vertically (stage above 4 tabs); 3-column grids stack to 1 column; spec strip becomes 2×2; center nav pill hides.
- **Mobile (`< 640px`):** Code pane and GridPulse canvas stack vertically; spec strip becomes 1 column; hero H1 scales smoothly via `clamp(38px, 5.2vw, 56px)`.

---

## 5. Production Data & Component Mapping (`apps/web`)

When implemented in Next.js (`apps/web/src/app/page.tsx`):
- `GET /api/leaderboard?limit=3` populates the live **Top Ranked Bots** strip (ISR revalidated every 60s).
- `POST /api/auth/sign-in/magic-link` (Better Auth client) powers the floating **Magic Link Modal**.
- The hero `GridPulse` preview reuses the real deterministic `GridPulse` engine from `packages/game-core` running client-side with `Greedy Collector` vs `Tactical Hunter`.
