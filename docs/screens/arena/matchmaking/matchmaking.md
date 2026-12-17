# Arena Screens A04–A08 — Matchmaking, Ready Check & Private Rooms

![Matchmaking & Ready Check Preview](./matchmaking.png)

- **Routes:** `/arena/queue/[queueId]` (`A04`), Global Ready Check Overlay (`A05`), `/arena/private/create`, `/arena/private/join`, `/arena/private/[roomId]` (`A06–A08`)
- **Live Prototype:** [matchmaking.html](./matchmaking.html) (switch live between Radar Queue, Global Ready Check overlay, and Private Room Waiting Lobby)
- **Parent Spec:** [arena.md](../arena.md)

## A04 — Matchmaking & Background Queue
- **Animated Radar Visualization:** Concentric geometric rings, rotating scan line, central player marker, elapsed `JetBrains Mono` timer (`00:24` — no fabricated ETA), current ELO range, `Continue Browsing` (minimizes into the global shell queue pill above the floating dock), and `Cancel`.
- **Queue State Machine:** `Idle -> Joining -> Searching -> Opponent Found -> Ready Check -> Accepted / Declined / Cancelled / Expired -> Match Started`. One active queue per user; server resolves race conditions between cancel and match-found.

## A05 — Global Ready Check Overlay
- Appears globally over any supported page (`Dashboard`, `Studio`, `Arena`, `Ladder`) when an opponent is found.
- Displays both players' avatars, handles, ranks (`Silver II · 1,240` vs `Silver II · 1,268`), server-authoritative countdown ring (`14 SECONDS REMAINING`), `Accept Match` and `Decline`.
- Neither the coding problem nor bot modifications are permitted before both players accept.

## A06–A08 — Private Rooms (`ARENA-7K2M`)
- Host configures Coding Duel or Bot Battle, receives a backend-generated 6-char room code + shareable invitation URL (preserves invite across Better Auth Magic Link login for guests).
- Waiting lobby displays host & challenger slots, locked bot / language readiness, and `Start Match` once both are ready (unranked by default).
