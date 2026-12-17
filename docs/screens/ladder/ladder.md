# CodeArena — Comprehensive Ladder, Rankings & Competitive Identity Specification (`L01–L18`)

> **Design System:** Option C — Editorial Stone (`#F7F6F3`) + Signal Orange (`#F97316`) + Cobalt (`#2563EB`) + Ink (`#111111`)
> **Core Engagement Loop:** `Learn → Develop → Compete → Earn Recognition → Analyze Performance → Improve → Compete Again`

---

## 1. Confirmed Competitive Architecture & Rating Model

### Independent Rating Pools (Never Averaged Together)
```typescript
type RatingPool =
  | "coding_duel:standard"
  | "bot:gridpulse:live"
  | "bot:gridpulse:automated";
```
Each pool independently tracks current rating, peak rating, 5-match placement status, wins/losses/draws, rank tier, and immutable `rating_events`.

### ELO Rating Mathematics (`ratingConfig` v1)
- **Defaults:** `initialRating = 1200`, `defaultKFactor = 32`, `placementMatches = 5`, `scale = 400`.
- **Expected Score:** `E_A = 1 / (1 + 10^((R_B - R_A) / 400))`, `E_B = 1 - E_A`.
- **Update:** `R'_A = R_A + K_A * (S_A - E_A)` where `S ∈ {1 (Win), 0.5 (Draw), 0 (Loss)}`.
- **Worked Example:** Player A (`1,200`) vs Player B (`1,400`), `K = 32` → `E_A ≈ 0.2403`. Win: `+24.31` (`1,224`), Loss: `-7.69`, Draw: `+8.31`.
- **Integrity:** Updates run inside a single PostgreSQL transaction with idempotency constraints on `(participant_id, rating_pool_id, match_id)` — never duplicated by retried jobs or WebSockets.

### Proposed Rank Hierarchy & Thresholds
| Tier | ELO Range | Divisions | Visual Identity |
| :--- | :---: | :---: | :--- |
| **Unranked** | `< 5 placement matches` | — | Neutral dashed crest |
| **Bronze** | `< 1,000` | Explicit lower bands | Copper metallic geometry |
| **Silver** | `1,000 – 1,299` | III / II / I (100 pts each) | Steel cool geometry |
| **Gold** | `1,300 – 1,599` | III / II / I (100 pts each) | Warm gold emblem |
| **Platinum** | `1,600 – 1,899` | III / II / I (100 pts each) | Teal crystalline crest |
| **Diamond** | `1,900 – 2,199` | III / II / I (100 pts each) | Blue crystalline crest |
| **Master** | `2,200 – 2,699` | — | Purple technical crest |
| **Grandmaster** | `2,700 – 2,799` | — | Crimson elite crest |
| **Legend** | `2,800+` | — | Signal Orange & gold crest |

### Never-Pay-to-Win & Season Preservation Invariants
- **Free Rankings & Recognition:** Free users can reach `Legend #1`, register 1 active automated bot per game (identical to Pro/Creator), earn all achievements, and share public programmer profiles.
- **Persistent Skill Ratings:** 3-month competitive seasons (`Season 01 — Genesis`) snapshot final standings and rewards without resetting underlying skill ratings or completed 5-match placements.
- **Standard Tie Handling:** Equal authoritative ratings share the same position (`#1, #2, #2, #4`).

---

## 2. Complete Screen Inventory (`L01–L18`) & Subfolder Map

| Folder | Screen IDs | Routes Covered | Spec & Interactive Prototype |
| :--- | :---: | :--- | :--- |
| `home/` | `L01`, `L02`, `L16`, `L17` | `/leaderboard`, `/leaderboard/rankings`, `/leaderboard/rules` (Ladder Homepage, Season Banner, Dual Standing Cards, Global/Country Filters, Top-3 Podium, Ranking Table, Around Your Rank, 5-Match Placement Progress) | [home.md](file:///Users/marco/Desktop/software/code-arena/docs/screens/ladder/home/home.md) · [home.html](file:///Users/marco/Desktop/software/code-arena/docs/screens/ladder/home/home.html) · [home.png](file:///Users/marco/Desktop/software/code-arena/docs/screens/ladder/home/home.png) |
| `progression/` | `L03`, `L04`, `L05`, `L18` | `/leaderboard/progression`, `/leaderboard/seasons`, `/leaderboard/seasons/[id]` (Personal Rating History Chart, Division Progress, Rank Hierarchy Emblems, Season 01 Milestones & Season Archive) | [progression.md](file:///Users/marco/Desktop/software/code-arena/docs/screens/ladder/progression/progression.md) · [progression.html](file:///Users/marco/Desktop/software/code-arena/docs/screens/ladder/progression/progression.html) · [progression.png](file:///Users/marco/Desktop/software/code-arena/docs/screens/ladder/progression/progression.png) |
| `automated/` | `L10`, `L11` | `/leaderboard/bots/[gameSlug]`, `/leaderboard/bots/manage` (24/7 Automated Bot Ladder, Persistent Entry Identity, Explicit Version Replacement `v3 → v4`, Pause/Resume & Replay/Studio Links) | [automated.md](file:///Users/marco/Desktop/software/code-arena/docs/screens/ladder/automated/automated.md) · [automated.html](file:///Users/marco/Desktop/software/code-arena/docs/screens/ladder/automated/automated.html) · [automated.png](file:///Users/marco/Desktop/software/code-arena/docs/screens/ladder/automated/automated.png) |
| `profile/` | `L07`, `L12`, `L13`, `L15` | `/u/[handle]`, `/settings/profile`, `/settings/privacy` (Free Shareable Public Profile & Portfolio, Independent Pool Cards, Activity Heatmap, Featured Bot Projects with Private Source Protection, Privacy Controls) | [profile.md](file:///Users/marco/Desktop/software/code-arena/docs/screens/ladder/profile/profile.md) · [profile.html](file:///Users/marco/Desktop/software/code-arena/docs/screens/ladder/profile/profile.html) · [profile.png](file:///Users/marco/Desktop/software/code-arena/docs/screens/ladder/profile/profile.png) |
| `insights/` | `L06`, `L08`, `L09` | `/leaderboard/insights`, `/matches`, `/achievements` (Pro Competitive Intelligence by Topic & Bot Version, Personalized AI Insights, Match History distinguishing Ranked vs Casual, Achievements & Regional Pro Pricing) | [insights.md](file:///Users/marco/Desktop/software/code-arena/docs/screens/ladder/insights/insights.md) · [insights.html](file:///Users/marco/Desktop/software/code-arena/docs/screens/ladder/insights/insights.html) · [insights.png](file:///Users/marco/Desktop/software/code-arena/docs/screens/ladder/insights/insights.png) |

---

## 3. Authoritative Backend Architecture (`packages/db`, `apps/server`)

- **PostgreSQL Authoritative Storage:** `rating_pools`, `rating_configurations`, `player_ratings`, `rating_events`, `rank_thresholds`, `placement_progress`, `automated_ladder_entries`, `automated_entry_versions`, `automated_match_jobs`, `seasons`, `season_standings`, `season_snapshots`, `achievement_definitions`, `achievement_awards`, `xp_events`, `public_profiles`, `profile_preferences`.
- **Optional Redis Cache:** Sorted-set / snapshot cache for high-traffic top rankings & around-me queries — always rebuildable from PostgreSQL and preserving shared-place tie handling.
- **Hono API Groups:** `/api/ladder/*` (rankings, progression, placement, automated entries), `/api/seasons/*`, `/api/achievements/*`, `/api/profiles/*` (server-enforced privacy), and `/api/ladder/insights/*` (Pro entitlement-gated).
