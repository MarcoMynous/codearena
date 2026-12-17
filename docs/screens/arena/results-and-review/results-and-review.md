# Arena Screens A13, A14 & A15 — Results, Solution Review & Bot Replay

![Results & Review Preview](./results-and-review.png)

- **Routes:** `/arena/match/[matchId]/results` (`A13`), `/arena/match/[matchId]/review` (`A14`), `/replays/[matchId]?tick=84` (`A15`)
- **Live Prototype:** [results-and-review.html](./results-and-review.html) (switch live between **A13 Victory Results**, **A14 Coding Solution Review**, and **A15 Bot Battle Replay**)
- **Parent Spec:** [arena.md](../arena.md)

## A13 — Victory, Defeat & Draw Results (`/results`)
- Dedicated post-match screen (never silently redirects to Dashboard).
- Distinct states: **Victory** (Emerald accent, restrained rank progression), **Defeat** (sparing Rose, improvement-oriented), **Draw** (neutral explanation + authoritative rating delta).
- Side-by-side performance table explaining *exact* official win reason + 4 actions: `Find Next Match`, `Review Solution / Watch Replay`, `Request Rematch`, `Retry / Improve in Studio`.

## A14 — Coding Solution Review (`/review`)
- Immutable submitted source code in read-only Monaco view, **Grouped Test Case Analysis** (`Basic 3/3`, `Boundary 2/3`, `Large 4/4`, `Edge 2/2` respecting hidden-test disclosure policy), **Submission Timeline** (`02:15 -> 05:42 -> 08:24 Accepted`), **Reference Algorithm Insights** (`BFS · O(mn) time / O(mn) space`), and `Retry in Studio`.

## A15 — Bot Battle Replay & Analysis (`/replays/[matchId]`)
- Deterministic 150-tick playback (`0.5x / 1x / 2x / 4x`, frame stepping, event markers on timeline), Territory & Energy progression curves, Action distribution (`Move / Dash / Pulse / Wait`), and **`Debug Tick 84 in Studio`** (opens editable Studio draft at exact match seed & tick without altering the locked ranked version).
