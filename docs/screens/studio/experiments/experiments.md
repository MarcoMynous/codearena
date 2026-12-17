# Batch Simulation Lab & Algorithm Profiler (`S10`, `S17`, `S20`) — `/studio/experiments`

## Purpose
CodeArena Pro & Creator experimentation laboratory for running controlled, paired multi-scenario evaluations (`v3` vs `v4` across 100 matched scenarios with swapped sides) and profiling decision latency bottlenecks.

## Key Sections
1. **Experiment Summary Header (`S10`):** `Territory Hunter Strategy Comparison` — Paired `Version A: v3` vs `Version B: v4` across `100 matched scenarios` against `Wanderer`, `Greedy Collector`, and `Tactical Hunter` (durable background job status `COMPLETED · 100/100`).
2. **Paired Statistical Comparison Table:** Win rate (`54%` vs `71%`), Mean Controlled Territory (`62` vs `79`), Mean Remaining Energy (`2.1` vs `3.4`), Invalid Actions (`12` vs `3`), and Mean Decision Latency (`2.8 ms` vs `3.1 ms`) — clearly marked as illustrative development data, with explicit manual deployment (never auto-deploys).
3. **Opponent Breakdown & Territory Visuals:** Grouped win/loss/draw bars per opponent plus side-bias swap confirmation.
4. **Advanced Algorithm Profiler (`S17`):** Decision latency distribution (`Avg 3.1 ms`, `p50 2.6 ms`, `p95 8.4 ms`, `Max 19.2 ms` vs identical `100ms` ranked cap) highlighting contested-territory spikes.
5. **Experiment History (`S20`) & Regional Pro Context:** Past experiment runs with `Reopen` / `Duplicate` actions and transparent Nigeria regional pricing (`Pro — ₦8,000/month`) for Free users previewing the lab.
