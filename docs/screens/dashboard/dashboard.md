# Screen Spec — Authenticated Dashboard (`/dashboard`)

![CodeArena Dashboard — Returning & Experienced View](./dashboard.png)

- **Route:** `/dashboard` (Protected via Better Auth session; redirects to `/onboarding` if `onboardingCompleted === false`)
- **Live Interactive Prototype:** [dashboard.html](./dashboard.html) (includes live Quick Play modal, `⌘K` Command Palette, Notifications drawer, interactive dual-series chart filters, and prototype state switcher for State A / State B / State C)
- **First-Time User State Preview:** [dashboard-first-time.png](./dashboard-first-time.png)
- **Design System:** Option C — Editorial Stone (`#F7F6F3`) + Pure White (`#FFFFFF`) + Stark Ink (`#111111`) + Hairline Border (`#E5E5E0`) + Signal Orange (`#F97316` — Brand & Coding Duels) + Cobalt (`#2563EB` — Bot Battles) + Emerald (`#10B981`) + Amber (`#F59E0B`) + Rose (`#E11D48`)

---

## 1. Philosophy & Core Engagement Loop

The Dashboard is the player's **personal headquarters**—balancing competitive esports energy with a refined, distraction-free developer workspace.

**Primary Loop:** `Practice -> Compete -> Receive Results -> Understand Mistakes -> Improve -> Compete Again`

### Equal Core Pillars (Independent Ratings)
1. **Coding Duels (`#F97316` Signal Orange):** Real-time head-to-head algorithmic problem-solving with automated test-case judging, execution time & memory evaluation, and an independent **Coding Duel ELO**.
2. **Autonomous Bot Battles (`#2563EB` Cobalt):** Writing Python / JS / TS autonomous bots for deterministic games (starting with `GridPulse`) with **per-game independent ELO** (e.g., Gold III in Coding Duels, Diamond I in GridPulse).
3. **Account XP (`#F59E0B` Amber):** Separate progression currency earned via practice, tutorials, daily challenges, and events. Never pay-to-win and never conflated with ELO.

---

## 2. Technical Stack & Dependencies (`apps/web`)

- **Framework:** Next.js App Router, React, TypeScript, Tailwind CSS, `shadcn/ui`, `pnpm`, Turborepo.
- **Animations:** Motion for React (`import { motion, AnimatePresence, useReducedMotion } from "motion/react"`). Respect OS reduced-motion preferences; pause off-screen/hidden demo animations.
- **Icons & Charts:** `lucide-react` + `recharts` (or shadcn chart wrappers).
- **Install (when scaffolding `apps/web`):**
  ```bash
  pnpm --filter ./apps/web add motion lucide-react recharts
  ```
- **Reused `shadcn/ui` Primitives:** `Dialog`, `Sheet`, `Tooltip`, `DropdownMenu`, `Command`, `Tabs`, `Progress`, `Skeleton`, `Badge`, `Button`, `Card`, `ScrollArea`, `Avatar`, `Separator`.
- **Rendering Strategy:** Server Components for initial layout & authoritative data fetching; Client Components strictly for interactive islands (charts, Quick Play modal, notifications, `⌘K` palette, Motion transitions).

---

## 3. Vertically Scrollable Layout & Navigation Shell

The dashboard is a **naturally scrollable vertical page** (`max-width: 1440px`, responsive padding `16px–40px`, 12-column desktop grid, zero scroll-hijacking, zero cramped fixed-height cards, generous bottom padding so the floating dock never obscures content).

### Top Utility Bar (`58–64px`, sticky + subtle blur)
- **Left:** CodeArena geometric 4-diamond logo + wordmark + optional breadcrumb.
- **Center:** Global Search trigger (`Search anything...` with `⌘K` on macOS / `Ctrl+K` on Windows).
- **Right:** Daily streak pill, `+ New` shortcut, Notifications bell (with unread badge), User avatar + `@handle` + Profile dropdown (`Profile`, `Organizations`, `Upgrade to Pro`, `Settings`, `Sign out`).

### Bottom-Center Floating Navigation Dock
- **5 Primary Items:** `Overview` (`/dashboard`) · `Studio` (`/studio`) · `Arena` (`/arena`) · `Ladder` (`/leaderboard`) · `Quick Play` (opens modal/sheet — distinct Signal Orange accent without overpowering tabs).
- Uses Motion shared `layoutId` active indicator; hides automatically during active live matches or focused full-screen coding sessions. No permanent left sidebar.

---

## 4. Adaptive User Presentation States (Data-Driven)

Presentation states are **derived from real user activity**, and **Coding Duels and Bot Battles adapt independently** (e.g., a player can see an Experienced Diamond II Coding Duel card alongside a Beginner Unranked Bot Battle card).

| State | Trigger | Experience |
| :--- | :--- | :--- |
| **State A — First-Time User** | Completed onboarding, 0 matches & 0 bots | Welcome heading (`Welcome to CodeArena, Alex.`), **Getting Started 4-Milestone Card** (`1 of 4 milestones completed`), **2 Interactive Tutorial Cards** (`Your first Coding Duel` & `Build your first autonomous bot` with skip option), unranked dual competitive cards with clear unlock guidance, and helpful empty states instead of fake charts. |
| **State B — Returning User** | Has saved drafts, bots, or prior activity | `Welcome back, Alex.`, **Reconnectable Active Match Banner** (when backend verifies live match), dual competitive cards, Continue Working (resume problem or bot), recent matches, rating progression, daily challenges. |
| **State C — Experienced Competitive** | Established seasonal ranks & match history | `Keep climbing, Alex.`, seasonal rank crests, progress to next tier, dual-series rating history, active ranked bots (Draft vs Deployed version badges), personal bests, and tournament qualification info. |

---

## 5. Section-by-Section Specification (Top to Bottom)

1. **Welcome & Player Identity:** `SEASON 01 / OVERVIEW`, personalized greeting from profile, `@handle`, account level/XP, concise supporting copy.
2. **Active Match Rejoin Banner (Conditional):** Appears only when backend verifies an active reconnectable match (*"Your match is still active. Rejoin to continue competing."*).
3. **Live Competition / Announcement Strip (Conditional):** Narrow single-line bar (`● LIVE · GridPulse Diamond Match · @bytehunter vs @stackwizard` + `Spectate`). Omitted completely when no live public event exists.
4. **Dual Equal Competitive Cards (2-Column 50/50 Desktop, Stacked Mobile):**
   - **Card 1 — Coding Duels (`CODING DUELS`):** *"Outcode your opponent."* + miniature editor illustration (blinking cursor / test pass indicator), geometric SVG Rank Emblem (`Silver II`), `1,240 ELO`, `+24 ELO`, `60 points to Silver I` progress bar. CTAs: `Find a Duel` (primary) & `Practice` (secondary).
   - **Card 2 — Bot Battles (`BOT BATTLES`):** *"Let your code fight."* + miniature `GridPulse` visualization, game badge (`GridPulse`), geometric SVG Rank Emblem (`Gold III`), `1,380 ELO`, `120 points to Gold II`, eligible bot count (`2 bots ready`). CTAs: `Enter Battle` (primary) & `My Bots` (secondary).
5. **Personal Performance Statistics (4-Card Row, 2×2 Mobile):**
   - `Matches played` · `Win rate` (shows `—` / *"Not yet established"* if 0 matches) · `Problems solved` · `Active bots`, each with descriptive tooltip and scope indicator.
6. **Rating Progression + Continue Working (12-Column Split: 7 cols / 5 cols):**
   - **Competitive Performance Chart (Recharts):** Dual-series (`#F97316` Coding Duels vs `#2563EB` Bot Battles), mode filter (`All` / `Coding Duels` / `Bot Battles`), range filter (`7d` / `30d` / `90d` / `Season` / `All`), accessible tooltips, `View Performance ->`.
   - **Continue Working:** Recently edited programming problems (`Shortest Path in a Grid · Medium · Graph Theory · Python`) and autonomous bots (`Territory Hunter · GridPulse · Python · Draft v4 / Deployed v3 · Last build passed`). **Critical Versioning Rule:** Editing a draft never alters the deployed ranked version until explicitly validated and deployed.
7. **Recent Matches + Daily Challenges & Achievements (12-Column Split: 7 cols / 5 cols):**
   - **Recent Matches (~5 items):** Unified feed of Coding Duels (`12/12 tests`, `+24 ELO`, `Review Solution`) and Bot Battles (`84–112`, `−16 ELO`, `Watch Replay`). Never relies on colour alone (uses icon + text + badge).
   - **Daily Challenges & Achievements:** Animated progress bars (`Solve two practice problems · 1/2 · +100 XP`), cosmetic/educational achievement badges (`First Blood`, `Bot Architect`, `Rising Star`) behind feature flags until backend-wired.
8. **Live Now (Spectating):** Public active Bot Battle & Coding Duel cards with spectator counts and delayed/fair previews (never exposes live private source code or hidden tests).
9. **Upcoming Competitions & Tournaments:** Public cups (`Weekly Coding Duel Cup`, `GridPulse Championship`) and clearly labeled **Organization / School Leagues** (`CS2026 Campus Coding Cup`), with registration status and eligibility.

---

## 6. Interactive Overlays

1. **Quick Play Modal / Mobile Bottom Sheet:**
   - Step 1: Equal selectable cards (`Coding Duel` vs `Bot Battle`).
   - Step 2: Format (`Ranked`, `Casual`, `Private` with clear ELO explanations).
   - Step 3: `Continue` routes to `/arena` configuration (never auto-queues without confirmation).
2. **Notifications Panel (Popover / Sheet):** Unread badge, match/ladder/invite/org updates, timestamps, `Mark as read`, `Mark all as read`, keyboard accessible.
3. **Global Search Command Palette (`⌘K` / `Ctrl+K`):** Grouped results (Problems, Bots, Players, Games, Competitions, Navigation), debounced server search respecting private permissions, loading & empty states.

---

## 7. Next.js Modular Component Architecture (`apps/web/src/components/dashboard/`)

```text
dashboard/
├── dashboard-shell.tsx          # Sticky header, scrollable container, bottom floating dock
├── dashboard-header.tsx         # Brand, Cmd+K trigger, streak, notifications, profile menu
├── welcome-section.tsx          # Adaptive greeting, season, handle, active match rejoin banner
├── live-announcement-strip.tsx  # Conditional live match / event strip
├── getting-started/             # State A: 4-milestone tracker + interactive tutorial cards
├── competitive-experiences/     # coding-duel-card, bot-battle-card, rank-emblem, rating-progress
├── player-statistics.tsx        # 4-metric row with tooltips & zero-match guards
├── rating-progression.tsx       # Recharts dual-series ELO chart + filters
├── continue-working.tsx         # Recent problem drafts & bot Draft/Deployed version cards
├── recent-matches.tsx           # Unified Coding Duel + Bot Battle history with review links
├── daily-challenges.tsx         # Daily quests, XP bars & achievements
├── live-matches.tsx             # Public spectating previews
├── upcoming-competitions.tsx    # Public & School/Org tournaments
├── quick-play-modal.tsx         # 2-step mode + format confirmation modal/sheet
├── notifications-panel.tsx      # Accessible unread/read notifications popover
├── command-palette.tsx          # Cmd+K global search dialog
└── states/                      # loading-state (skeletons), empty-state, error-state
```

### Required Deterministic Development Fixtures (8 Scenarios)
1. Brand-new user (State A)
2. Returning user with practice activity
3. Returning user with completed competitive matches
4. Experienced competitive user (State C)
5. Hybrid: Diamond II in Coding Duels + Unranked in Bot Battles
6. Hybrid: Diamond I in Bot Battles + Unranked in Coding Duels
7. User with active reconnectable match
8. Loading (skeletons), empty, and per-section error states

---

## 8. Ranking Hierarchy & Accessibility Rules

- **Rank Tiers (Authoritative Backend Config):** `Unranked` → `Bronze` → `Silver` → `Gold` → `Platinum` → `Diamond` → `Master` → `Grandmaster` → `Legend` (scalable geometric SVG emblems—never emoji).
- **Accessibility:** Semantic HTML, visible focus rings, `Escape` closes overlays with focus restoration, `useReducedMotion` support, text + icon + colour for every status, accessible chart summaries.
