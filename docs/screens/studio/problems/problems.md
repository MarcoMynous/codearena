# Problem Library & Practice Workspace (`S02`, `S03`, `S04`, `S05`, `S16`)

## Routes Covered
- `/studio/problems` (`S02` — Curated Problem Library)
- `/studio/problems/[slug]` (`S03` — Self-Paced Practice IDE, `S04` — Contextual AI Coach, `S05` — Submission Results)
- `/studio/submissions` (`S16` — Personal Submission History)

## Key Features
1. **Curated Problem Library (`S02`):** Search, Difficulty (`Easy / Medium / Hard`), Topic, and Status (`Not Attempted / In Progress / Solved`) filters over original problems with URL-preservable state.
2. **Resizable 3-Pane Practice Workspace (`S03`):**
   - **Left:** Problem Statement, **4-Level Progressive Hints** (Conceptual → Algorithmic → Implementation → Full Explanation on explicit request), Editorial, and Submissions tabs.
   - **Center:** Monaco Editor with per-language draft preservation (`Python`, `JavaScript`, `TypeScript`), truthful save indicator (`Saved` / `Saved locally` / `Sync failed`), and bottom Testing Console (`Test Cases`, `Custom Input`, `Output`, `Submissions`).
   - **Right (Collapsible):** **CodeArena Intelligence (`S04`)** with structured modes (`Give Me a Hint`, `Explain This Error`, `Review My Code`, `Analyze Complexity`) and remaining allowance indicator (`12 / 30` Pro).
3. **Run Code vs Submit Solution (`S05`):** Running tests sample/custom inputs without marking solved; Submitting runs hidden practice test cases and records an immutable verdict (`Accepted · 12/12 · 42 ms · 14 MB`) without touching ranked ELO.
