# Membership & Billing Settings (`M06`, `M11`–`M16`) — `/settings/billing`

## Purpose
Authenticated self-serve membership headquarters inside the standard CodeArena application shell (top utility bar + bottom-center floating glassmorphic dock).

## Sections & Interactive Flows
1. **`M16` — Payment Recovery Banner (Toggleable Alert):** Appears when subscription status is `PAST_DUE` or `GRACE_PERIOD`, showing remaining grace days and a 1-click `Update payment method` button without locking out core free play.
2. **`M11` — Current Membership Card:** Displays plan badge (`CodeArena Pro · Active`), regional price (`₦8,000 / month · Nigeria NGN`), next renewal date, payment provider (`Paystack · Visa •••• 4242`), and direct actions (`Change Plan`, `Cancel Membership`).
3. **`M12` — Usage & Monthly Allowances:** Live progress bars backed by `usage_allowances` (`AI Post-Match Reviews: 12 / 30`, `Studio Practice Runs: 260 / 1,000`, `Saved Bots: 8 / 30`) with exact reset date.
4. **`M13` — Billing History & Receipts:** Clean tabular ledger of `payment_transactions` with date, reference, amount, status pill, and downloadable receipt action.
5. **`M14` — Change Membership Drawer/Panel:** Switch between `Free`, `Pro`, and `Creator` or move from Monthly to Annual with transparent proration/next-cycle notes.
6. **`M15` — Zero-Dark-Pattern Cancellation Modal:** Clear confirmation showing exact access end date, noting that saved bots above the Free limit remain readable (never deleted), and confirming 1-click re-activation anytime.
7. **`M06` — Contextual Upgrade Dialog (Preview Trigger):** Non-intrusive modal triggered inside Studio/Arena when a Free user hits a quota (e.g., 4th saved bot or deep AI match breakdown), explaining the exact limit and linking to `/checkout`.
