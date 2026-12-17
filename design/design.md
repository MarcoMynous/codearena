# CodeArena — Design System Specification (`design.md`)

![CodeArena 14-Section Design System Poster](./design.png)

**Version:** 1.0 · **Direction:** Option C — Editorial Stone + Signal Orange
**Mobbin Reference Structure:** Cloudflare Workers (tabbed code & arena hero), Laravel Cloud (horizontal-tab stone dashboard & ink primary buttons), Replit (floating Magic Link modal over live studio).

All Tailwind CSS variables and `shadcn/ui` components in `packages/ui` and `apps/web` must implement these exact 14 sections.

---

## 01 — Colors

### Primary Scale (Signal Orange — Brand CTA & Team A)
| Token | Hex | Usage |
| :--- | :---: | :--- |
| `Primary 500` | `#F97316` | Primary brand CTA (`Start coding`), active tab indicator bar, Team A bot & territory |
| `Primary 400` | `#FB923C` | Hover states, focus accents |
| `Primary 300` | `#FDBA74` | Subtle borders & highlights |
| `Primary 200` | `#FED7AA` | Soft orange badge fills & spacing blocks |
| `Primary 100` | `#FFF7ED` | Lightest tinted callout surfaces |

### Neutral & Editorial Stone Scale
| Token | Hex | Tailwind / CSS Var | Usage |
| :--- | :---: | :--- | :--- |
| `Ink 950` | `#111111` | `--foreground` | Primary headings, stark black action buttons (`+ New Bot`, `Send Magic Link`) |
| `Neutral 700` | `#3F3F46` | `--ink-secondary` | Body paragraphs, table text |
| `Neutral 500` | `#71717A` | `--muted-foreground` | Captions, metadata, timestamps, line numbers |
| `Neutral 300` | `#D4D4D8` | `--border-strong` | Input borders on hover, subtle dividers |
| `Stone 200` | `#E5E5E0` | `--border` | 1px architectural hairline borders & grid lines |
| `Stone 100` | `#F5F5F4` | `--muted` | Dashboard canvas, inactive tabs, secondary chips |
| `Stone 50` | `#F7F6F3` | `--background` | Primary editorial page background |
| `White` | `#FFFFFF` | `--card` | Elevated cards, modals, code containers |

### Semantic & Arena Accents
| Token | Hex | Usage |
| :--- | :---: | :--- |
| `Cobalt 600` (Team B) | `#2563EB` | Opponent bot & Team B territory contrast on `GridPulse` grid |
| `Emerald 500` (Live / Win) | `#10B981` | Live status dots, energy orbs, positive ELO delta (`+18`), passing tests |
| `Amber 500` (Pro / Queue) | `#F59E0B` | `PRO` tier badge, matchmaking queue indicator |
| `Rose 600` (Loss / Error) | `#E11D48` | Runtime/timeout errors, negative ELO delta (`-12`) |

---

## 02 — Typography

| Family | Traits | Role |
| :--- | :--- | :--- |
| **Space Grotesk** | Geometric · Sharp · Editorial | Display headlines, hero titles, section headers |
| **Inter** | Neutral · Legible · Balanced | Navigation, body copy, forms, buttons, tables |
| **JetBrains Mono** | Technical · Tabular · Crisp | Monaco code editor, ELO ratings, tick counters, console logs |

---

## 03 — Type Scale

| Style | Font | Size / Line Height | Weight | Use |
| :--- | :--- | :---: | :---: | :--- |
| `Display 1` | Space Grotesk | `48 / 56` | Bold (700) | Landing hero headline |
| `Display 2` | Space Grotesk | `36 / 44` | Bold (700) | Page titles |
| `Heading 1` | Inter | `28 / 36` | Semi Bold (600) | Section headers |
| `Heading 2` | Inter | `22 / 30` | Semi Bold (600) | Dashboard & modal titles |
| `Heading 3` | Inter | `18 / 26` | Medium (500) | Card titles |
| `Body Large` | Inter | `16 / 24` | Regular (400) | Hero subcopy |
| `Body` | Inter | `14 / 20` | Regular (400) | Standard UI, tables, descriptions |
| `Mono HUD` | JetBrains Mono | `12 / 16` | Medium (500) | Ticks, ELO, badges, console |

---

## 04 — Spacing System

Base unit: **`4px`** (`0.25rem`)

| Token | `4` | `8` | `12` | `16` | `24` | `32` | `40` | `48` | `64` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Pixels** | 4px | 8px | 12px | 16px | 24px | 32px | 40px | 48px | 64px |
| **Rem** | 0.25rem | 0.5rem | 0.75rem | 1rem | 1.5rem | 2rem | 2.5rem | 3rem | 4rem |

---

## 05 — Radius & Shadows

- **Radius:** `4px (xs)` · `8px (sm — buttons/inputs)` · `12px (md — cards/modals)` · `16px (lg — hero containers)` · `24px (xl)` · `9999px (full — pills)`
- **Shadows (Soft Architectural Light Elevation):**
  - `Sm`: `0 1px 2px 0 rgba(17, 17, 17, 0.05)`
  - `Md`: `0 4px 12px -2px rgba(17, 17, 17, 0.08)`
  - `Lg`: `0 12px 24px -4px rgba(17, 17, 17, 0.10)`
  - `Modal`: `0 20px 40px -8px rgba(17, 17, 17, 0.14)` (floating Magic Link modal)

---

## 06 — Icons

- **Library:** `lucide-react`
- **Grid:** `24×24px` (default UI size `16px` / `20px`)
- **Stroke:** `1.75px` stroke width, rounded caps & joins
- **Styles:** Outline for navigation, tables, and actions; Filled for active badges, rank medals, and status icons.

---

## 07 — Buttons

| Variant | Default | Hover | Disabled |
| :--- | :--- | :--- | :--- |
| **Brand Primary** (`Start coding`) | Bg `#F97316`, Text `#FFFFFF` | Bg `#EA580C` | Opacity 40% |
| **Ink Primary** (`+ New Bot`, `Send Magic Link`) | Bg `#111111`, Text `#FFFFFF` | Bg `#27272A` | Opacity 40% |
| **Secondary** (`Watch Replay`) | Bg `#FFFFFF`, Border `1px #E5E5E0`, Text `#111111` | Bg `#F5F5F4` | Opacity 40% |
| **Ghost / Text** (`View Docs`) | Transparent, Text `#71717A` | Text `#111111` | Opacity 40% |

- **Specs:** Height `40px` (default) / `32px` (compact), Padding `0 16px`, Radius `8px` (`9999px` pill for marketing hero CTA), Font `Inter Medium 14px`.

---

## 08 — Inputs

- **Types:** Magic Link email input (`alex@codearena.dev`), Global search (`Search bots...`), Language / Opponent select dropdown.
- **Specs:** Height `40px`, Radius `8px`, Bg `#FFFFFF`, Border `1px solid #E5E5E0`, Padding `0 14px`, Focus border `1.5px solid #F97316` with `0 0 0 3px rgba(249, 115, 22, 0.15)`.

---

## 09 — Badges & Tags

- **Language Pills:** `PYTHON` (`#FFF7ED` bg + `#EA580C` text), `JAVASCRIPT` (`#F5F5F4` bg + `#111111` text).
- **Mode Tags:** `1V1 ARENA`, `3V3 TEAM`, `DUEL` (`#F5F5F4` bg, `1px solid #E5E5E0`, `JetBrains Mono 11px`).
- **Status Pills:** `LIVE` (`#ECFDF5` bg + `#059669` text), `PRO` (`#FFFBEB` bg + `#D97706` text).

---

## 10 — Status & Indicators

- `Live Match`: `#10B981` pulsing dot
- `Win +18`: `#10B981` check icon + emerald pill
- `Queued`: `#F97316` subtle spinner
- `Loss -12 / Timeout`: `#E11D48` rose indicator
- `Locked`: `#71717A` lock icon

---

## 11 — Progress Bars

- **Territory Tug-of-War Bar:** Dual-fill horizontal bar (`#F97316` Team A left vs `#2563EB` Team B right, `8px` height, `rounded-full`).
- **Course / XP Progress Bar:** `#E5E5E0` track with `#F97316` fill and right-aligned monospace `% complete`.

---

## 12 — Cards

All cards use `#FFFFFF` surface, `1px solid #E5E5E0` border, `12px` radius, `16px–20px` padding:
1. **Arena Match Card:** Game badge, live tick counter, Orange vs Cobalt score bar, "Spectate" CTA.
2. **Bot Card:** Bot name + version (`v4`), Live dot, ELO, Language, avg tick ms, Win Rate, "Open Studio" button.
3. **Course Mission Card:** Track badge, lesson title, objectives count, duration, completion status.
4. **Leaderboard Row Card:** Rank (`#1`–`#3`), Player + Bot, Language pill, ELO, Win Rate, Replay link.

---

## 13 — Navigation

- **Top Nav (`56px`):** Warm stone `#F7F6F3/90 backdrop-blur`, `1px solid #E5E5E0` bottom border, CodeArena logo, centered links (`Arena`, `Ladder`, `Docs`, `Pricing`), right-side Signal Orange `Start coding` pill.
- **Dashboard Sub-Nav:** Horizontal tab bar (`Overview | Studio | Live Arena | Ladder | Courses`) with `2px solid #111111` active bottom border (no heavy left sidebar).
- **Breadcrumbs & Pagination:** `Arena > GridPulse > Replay #4821`; `32×32px` pagination buttons with `#111111` active state.

---

## 14 — Design Principles

1. **Zero-Friction Play:** Visitors run a bot in the arena within 10 seconds before seeing a floating Magic Link modal.
2. **Editorial Clarity:** Warm stone surfaces, hairline 1px grids, stark ink contrast, and restrained signal orange accents.
3. **Code & Grid Together:** Editor and 2D arena share the stage in one hairline-framed interactive workspace.
4. **Fair & Accessible:** High-contrast light editorial palette (WCAG AA+), keyboard navigation, and color-blind-safe icons/shapes alongside orange/cobalt hues.
