# 03 — UI & Design System

**CodeArena** uses **Option C: Editorial Stone + Signal Orange**—an architectural, high-contrast light developer aesthetic inspired by **Cloudflare Workers**, **Laravel Cloud**, and **Replit**.

For exact color tokens, typography scale, spacing, buttons, inputs, and cards, see [design/design.md](../design/design.md) and [design/design.png](../design/design.png).

---

## Core Structural Decisions (Mobbin-Grounded)

1. **Bottom-Center Floating Dock (No Left Sidebar):** Authenticated pages use a minimal 60px top utility bar (`CodeArena`, `⌘K` search, `+ New Bot`, `@handle` dropdown) paired with a **bottom-center floating glassmorphic dock** (`Overview | Studio | Arena | Ladder` + `Play 1v1` CTA; `Courses` joins in Phase 3) so the Bot Studio and 2D Arena get full horizontal width.
2. **Interactive Tabbed Hero:** The landing page showcases live `bot.py` code alongside a live `GridPulse` grid on the left, controlled by 4 vertical feature tabs with a `#F97316` Signal Orange active bar on the right.
3. **Floating Magic Link Auth Modal:** Instead of kicking users to a dead login page, clicking **Save Bot** or **Deploy to Ladder** opens a centered white modal directly over the blurred live Studio—email-only input, zero passwords, powered by Better Auth + Nodemailer.
4. **Hairline Architectural Framing:** Warm stone `#F7F6F3` canvas, pure white `#FFFFFF` cards, `1px solid #E5E5E0` borders, stark `#111111` ink primary actions, and `#F97316` signal orange reserved strictly for brand CTAs, active indicators, and Team A.

---

## Screen-by-Screen Structure

### 1. Landing Page (`/`)
- **Top Nav:** Orange 4-diamond `CodeArena` logo, centered pill nav (`Arena | Ladder | Docs | Pricing`), right-side Signal Orange `Start coding` button.
- **Hero:** Bold `Space Grotesk` headline (*"Code bots that compete 24/7"*), concise 2-line subtitle, and a hairline-bordered interactive showcase box:
  - Left: `bot.py` code snippet + live `GridPulse` grid battle.
  - Right: 4 vertical clickable tabs (`1v1 Autonomous Arena`, `3v3 Team Signals`, `24/7 ELO Ladder`, `Python & JS Sandbox`) with orange left active bar.
- **Below the Fold:** Live Top 5 Ranked Bots strip with clickable replays.

### 2. Dashboard (`/dashboard`)
- **Top Bar:** Workspace/Bot switcher (`AlphaPulse`), global search (`Search bots...`), profile avatar.
- **Horizontal Sub-Nav:** `Overview | Studio | Live Arena | Ladder | Courses`.
- **Active Bots Card:** Clean white card listing active bots (`AlphaPulse v4`, emerald `Live` dot, `1,842 ELO`, `Python 3.12 · 12ms avg tick`, `68% WR`) + stark black `+ New Bot` button.
- **Latest Ranked Matches:** Clean horizontal activity rows (`#4821`, `AlphaPulse v4 vs NovaGrid`, `+18 ELO`, `2m ago`, `Watch Replay`).

### 3. Bot Studio & Training Ground (`/studio`)
- Full-viewport (`100vh - 56px`) split-screen workspace framed with `1px solid #E5E5E0`:
  - Left (48%): Monaco Editor (Python / JS switcher, starter templates, `Run Battle` Signal Orange CTA, `Deploy to Ladder` Ink CTA).
  - Right (52%): `GridPulse` 15×15 HTML5 Canvas (Team A `#F97316` Orange vs Team B `#2563EB` Cobalt, `#10B981` Energy Orbs), playback scrubber (`0.5x–4x`), and synchronized Tick Console.

### 4. Passwordless Magic Link Modal
- Centered white card (`rounded-xl`, `Modal` shadow) floating over blurred `/studio` or `/arena`.
- Single email input (`alex@codearena.dev`), stark black `Send Magic Link` button, and `"No password required · Instant link"` footer.

### 5. Live 1v1 Arena (`/arena`) & Leaderboard (`/leaderboard`)
- `/arena`: Quick Match 1v1 queue, Private Lobby room code (`ARENA-7K2M`), and live WebSocket battle viewport.
- `/leaderboard` & `/replays/[id]`: Filterable ELO rankings (All / Python / JS) with one-click theater-mode replay viewer.
