# Screen Spec — Onboarding Wizard (`/onboarding`)

- **Route:** `/onboarding` (Automatically shown once after a new user verifies their first Better Auth Magic Link when `user.onboardingCompleted === false`)
- **Live Interactive Prototype:** [onboarding.html](./onboarding.html) (click through all 3 steps live)
- **Previous Screen in Flow:** [magic-link-sent.md](../auth/magic-link-sent.md)
- **Design System:** Option C — Editorial Stone (`#F7F6F3`) + Signal Orange (`#F97316`) + Ink (`#111111`) (see [design.md](../../../design/design.md))

---

## 1. Visual Previews (3-Step Guided Wizard)

### Step 1 — Arena Identity (Required)
![Step 1: Arena Identity](./step-1-identity.png)

### Step 2 — Language & Skill Tier (Language Required · Skill Skippable)
![Step 2: Language & Skill](./step-2-language-skill.png)

### Step 3 — Primary Goal & First Bot (Skippable · B2B Org Path Included)
![Step 3: Primary Goal & First Bot](./step-3-goal-bot.png)

---

## 2. Step-by-Step Rules & Validation

### Step 1 — Claim Your Arena Handle (`Required`)
- **Fields:**
  - `username`: 3–20 characters (`^[a-zA-Z0-9_]{3,20}$`), debounced live availability check via `GET /api/users/check-handle?username=<val>`.
  - `avatarAccent` (optional): 5 geometric monogram accents (`Orange`, `Cobalt`, `Emerald`, `Ink`, `Amber`).
- **Cannot skip:** A unique handle is required for leaderboards, 1v1 lobbies, and replay attribution.

### Step 2 — Primary Language & Experience (`Language Required · Skill Optional`)
- **Primary Language (required):**
  - `PYTHON` (`Python 3.12`) — pre-selects Python starter templates & Monaco Python grammar.
  - `JAVASCRIPT` (`JavaScript / TS`) — pre-selects JS/TS starter templates & Node VM runtime.
- **Bot Programming Experience (optional — `Skip skill` button applies `INTERMEDIATE`):**
  - `BEGINNER` ("New to bots") → defaults Training Ground opponent to Tier 1 `Wanderer`.
  - `INTERMEDIATE` → defaults Training Ground opponent to Tier 2 `Greedy Collector`.
  - `VETERAN` → defaults Training Ground opponent to Tier 3 `Tactical Hunter`.

### Step 3 — Primary Goal & First Bot (`Optional · Smart Defaults`)
- **Primary Goal (changes final CTA & post-onboarding route):**
  1. **Compete in 1v1 / 3v3 & climb the ELO ladder (`COMPETE`)** → CTA: `Enter Bot Studio ->` → routes to `/studio` (or `/dashboard`).
  2. **Learn algorithms & AI through guided courses (`LEARN`)** → CTA: `Start Track 1 ->` → routes to `/courses/autonomous-movement` (or `/studio` with Track 1 mission).
  3. **Run a school, bootcamp, or hiring league (`ORGANIZATION`)** → CTA: `Create Organization ->` → routes to `/org/new` (Better Auth Organization setup).
- **First Bot Name:** Pre-filled with `AlphaPulse v1` (or automatically populated with the user's unsaved Play-First draft from `localStorage` if they coded before signing in!).
- **Skip Behavior:** Clicking `Skip & use defaults` saves `skillLevel: "INTERMEDIATE"`, `primaryGoal: "COMPETE"`, creates `AlphaPulse v1` in their chosen language, and routes to `/studio`.

---

## 3. Database & API Contract (`packages/db` & `apps/server`)

- **Endpoint:** `PATCH /api/users/onboarding` (authenticated via Better Auth session cookie).
- **Payload:**
  ```json
  {
    "username": "marco_dev",
    "avatarAccent": "orange",
    "preferredLanguage": "PYTHON",
    "skillLevel": "INTERMEDIATE",
    "primaryGoal": "COMPETE",
    "starterBotName": "AlphaPulse v1",
    "draftCode": null
  }
  ```
- **Server Side Effects (Single Drizzle Transaction):**
  1. Updates `users` (`username`, `avatarAccent`, `preferredLanguage`, `skillLevel`, `primaryGoal`, `onboardingCompleted = true`).
  2. Inserts the user's first `bots` row for `gridpulse` using either `draftCode` (from `localStorage`) or the official starter template for `preferredLanguage`.
  3. Returns `{ redirectTo }` (`/studio`, `/courses`, or `/org/new`).
