# 05 — SaaS, Regional Pricing, Membership & Monetization Architecture

> **Status:** Locked Specification (v2 — Regional Pricing, Paystack-First Launch, Creator Ecosystem & B2B Organizations)
> **Design System:** Option C — Editorial Stone (`#F7F6F3`) + Signal Orange (`#F97316`) + Cobalt (`#2563EB`) + Ink (`#111111`)

---

## 1. Core Monetization Philosophy

CodeArena operates on four commercial pillars that scale naturally from individual players to creators and institutions:

1. **Free — Play and compete.** Full competitive access across both Coding Duels and Autonomous Bot Battles.
2. **Pro — Learn and improve.** Deeper diagnostics, AI code & match intelligence, expanded bot storage, extended replay retention, and full interactive courses.
3. **Creator — Build, publish, and earn.** Game creation studio (`@codearena/sdk`), custom tournaments, creator communities, and future marketplace monetization.
4. **Organizations — Educate, host competitions, and discover talent.** Universities, secondary schools, coding bootcamps, and engineering hiring teams running private leagues and assessments via Better Auth Organizations.

### Never Pay-to-Win Invariant (Sacred Rule)

> A programmer on the **Free** tier must be able to reach `#1` on both the **Coding Duels** and **Bot Battles** ladders without ever purchasing a subscription.

Paid memberships **never** grant:
- Extra per-tick CPU time (all ranked bots share the exact 100ms sandbox budget).
- Extra in-match energy, larger map visibility, or altered game physics.
- Rating boosts, ELO protection, or preferential matchmaking.
- In-match AI assistance during official ranked Coding Duels.

---

## 2. Membership Tiers & Feature Matrix

| Capability | Free (`FREE`) | Pro (`PRO`) | Creator (`CREATOR`) | Organizations (`ORG`) |
| :--- | :--- | :--- | :--- | :--- |
| **Coding Duels & Bot Battles** | Unlimited public ranked & casual | Unlimited + Private rooms | Everything in Pro + Custom ruleset rooms | Private org-only arenas & brackets |
| **Bot Sandbox Budget** | 100ms / tick (identical) | 100ms / tick (identical) | 100ms / tick (identical) | 100ms / tick (identical) |
| **Saved Bot Slots** | 3 bots | 30 bots + version history | 100 bots + version branching | Custom per seat |
| **Studio Practice Runs** | 100 / month | 1,000 / month | 3,000 / month | Custom org pool |
| **Match Replay Retention** | Last 10 matches | Full history + heatmaps & tick profiler | Full history + exportable telemetry | Full member replay & audit log |
| **AI Intelligence (Post-Match)** | 3 reviews / month (summary) | 30 reviews / month (deep post-match & bot diagnostics) | 100 reviews / month + game-design QA | Custom / disabled in exams |
| **Interactive Courses** | Track 1 (Autonomous Movement) | All tracks + verifiable certificates | All tracks + author draft modules | Custom assignments & cohort tracking |
| **Game Creation (`@codearena/sdk`)** | Play all community games | Play + fork public templates | Build, validate, publish & host community ladders | Private org-only custom games |
| **Marketplace & Monetization** | Buy/join community content | Buy/join community content | Earn revenue (15% provisional platform fee) | Custom institutional licensing |
| **Tournaments & Admin** | Join public tournaments | Create private friend rooms | Host branded community tournaments | Better Auth Org invites, cohorts, CSV/API export |

---

## 3. Regional Pricing Catalog (Server-Authoritative Minor Units)

All monetary amounts are stored and processed strictly as **integer minor units** (kobo, cents, pence, paise, pesewas) — never floating-point currency math. Annual billing equals **10× monthly** (2 months free).

### Confirmed Launch Market — Nigeria (`NG` / `NGN` via Paystack)

| Plan | Monthly (`NGN`) | Monthly Minor Units (kobo) | Annual (`NGN`) | Annual Minor Units (kobo) | Status |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Free** | `₦0` | `0` | `₦0` | `0` | **Confirmed** |
| **Pro** | `₦8,000 / mo` | `800000` | `₦80,000 / yr` (`₦6,667/mo`) | `8000000` | **Confirmed** |
| **Creator** | `₦25,000 / mo` | `2500000` | `₦250,000 / yr` (`₦20,833/mo`) | `25000000` | **Confirmed** |

### Provisional International Regional Catalog (Future Stripe / Multi-Currency Expansion)

| Region | Code | Currency | Pro Monthly | Pro Annual | Creator Monthly | Creator Annual | Provider |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Nigeria** | `NG` | `NGN` | `₦8,000` | `₦80,000` | `₦25,000` | `₦250,000` | **Paystack (Live Launch)** |
| **United States** | `US` | `USD` | `$7.99` | `$79.90` | `$19.00` | `$190.00` | Stripe *(Planned)* |
| **United Kingdom** | `GB` | `GBP` | `£6.99` | `£69.90` | `£15.99` | `£159.90` | Stripe *(Planned)* |
| **Eurozone** | `EU` | `EUR` | `€7.99` | `€79.90` | `€19.00` | `€190.00` | Stripe *(Planned)* |
| **India** | `IN` | `INR` | `₹399` | `₹3,990` | `₹1,299` | `₹12,990` | Stripe / Regional *(Planned)* |
| **Ghana** | `GH` | `GHS` | `GH₵75` | `GH₵750` | `GH₵200` | `GH₵2,000` | Paystack *(Planned)* |
| **South Africa** | `ZA` | `ZAR` | `R119` | `R1,190` | `R299` | `R2,990` | Paystack *(Planned)* |

> **Pricing Resolution Rule:** Region is inferred from request geolocation headers (`CF-IPCountry` / `X-Vercel-IP-Country`) with an explicit user-selectable country/currency picker on `/pricing` and `/checkout`. Server checkout always resolves the authoritative price ID from PostgreSQL — client-submitted amounts are never trusted.

---

## 4. Architecture: Strict Separation of Plans, Prices & Entitlements

CodeArena separates **what a user buys** from **what a user can do** across three dedicated monorepo packages:

- `packages/billing` — Provider abstraction (`BillingProvider` interface with `PaystackProvider` first, `StripeProvider` later), regional price lookup, checkout session creation, webhook signature verification, and invoice ledger.
- `packages/entitlements` — Pure server-authoritative capability resolver (`hasEntitlement(userId, key)`), plan-to-capability mapping, and concurrency-safe usage reservation (`reserveUsage(userId, metric, amount)`).
- `packages/intelligence` — Post-match AI code & bot telemetry reviewer built on the Vercel AI SDK (`@ai-sdk/google`), strictly gated behind `reserveUsage('ai_reviews')` and disabled during live ranked duels.

### Subscription State Machine

```mermaid
stateDiagram-v2
    [*] --> FREE
    FREE --> CHECKOUT_PENDING : Initialize Paystack Checkout
    CHECKOUT_PENDING --> ACTIVE : Verified Webhook (charge.success)
    CHECKOUT_PENDING --> FREE : Abandoned / Failed
    ACTIVE --> CANCEL_AT_PERIOD_END : User Cancels (Retains access)
    ACTIVE --> PAST_DUE : Renewal Failed
    PAST_DUE --> GRACE_PERIOD : 7-Day Recovery Window
    GRACE_PERIOD --> ACTIVE : Payment Recovered
    GRACE_PERIOD --> EXPIRED : Grace Window Elapsed
    CANCEL_AT_PERIOD_END --> EXPIRED : Period End Reached
    EXPIRED --> FREE : Downgrade Entitlements
```

### Critical Security & Reliability Rules
1. **Never activate on browser redirect.** Redirecting from Paystack to `/checkout/success` shows a verification state (`M08`) and polls `GET /api/billing/checkout/:reference/status` until the signed webhook or server-side Paystack verify endpoint commits `ACTIVE` to PostgreSQL.
2. **Webhook Inbox Pattern.** Every incoming webhook is verified via `HMAC-SHA512` (`x-paystack-signature`), inserted into `billing_webhook_events` with a unique `providerEventId` for idempotency, and processed atomically inside a Drizzle transaction.
3. **Concurrency-Safe Usage Allowances.** Metered quotas (`ai_reviews`, `practice_runs`, `saved_bots`) are enforced via atomic PostgreSQL `INSERT ... ON CONFLICT DO UPDATE ... WHERE used + $delta <= limit` so concurrent requests cannot race past plan caps.

---

## 5. Drizzle Database Schema (`packages/db/src/schema/billing.ts`)

| Table | Purpose | Key Columns |
| :--- | :--- | :--- |
| `billing_plans` | Canonical plan definitions | `id`, `slug` (`free`, `pro`, `creator`), `name`, `isActive`, `entitlementsJson` |
| `billing_prices` | Regional minor-unit prices | `id`, `planId`, `countryCode`, `currency`, `interval` (`month`, `year`), `amountMinor`, `provider`, `providerPlanCode`, `isActive` |
| `billing_customers` | User ↔ Provider mapping | `id`, `userId`, `provider` (`paystack`, `stripe`), `providerCustomerCode`, `email` |
| `subscriptions` | Normalized active/historical memberships | `id`, `userId`, `planId`, `priceId`, `provider`, `providerSubscriptionCode`, `status`, `currentPeriodStart`, `currentPeriodEnd`, `cancelAtPeriodEnd` |
| `payment_transactions` | Immutable payment & receipt ledger | `id`, `userId`, `subscriptionId`, `reference`, `provider`, `amountMinor`, `currency`, `status`, `paidAt`, `receiptUrl` |
| `billing_webhook_events` | Idempotent webhook inbox | `id`, `provider`, `providerEventId` (unique), `eventType`, `payloadJson`, `processedAt`, `error` |
| `usage_allowances` | Monthly metered quota tracking | `id`, `userId`, `metric` (`ai_reviews`, `practice_runs`), `periodKey` (`YYYY-MM`), `used`, `limit`, `updatedAt` |
| `organization_inquiries` | B2B leads from `/organizations/contact` | `id`, `orgName`, `orgType` (`university`, `school`, `bootcamp`, `company`), `contactEmail`, `seatEstimate`, `notes`, `status` |

---

## 6. Hono Billing API Routes (`apps/server/src/routes/billing.ts`)

- `GET /api/billing/catalog?country=NG` — Returns active plans, regional prices, currency formatting metadata, and current user tier.
- `POST /api/billing/checkout` — Authenticated. Resolves server-authoritative `priceId`, creates a `CHECKOUT_PENDING` transaction, initializes Paystack Hosted Checkout, and returns `{ authorizationUrl, reference }`.
- `GET /api/billing/checkout/:reference/status` — Polls server verification status (`pending | active | failed`) for `M08` / `M09` / `M10`.
- `POST /api/billing/webhooks/paystack` — Verifies `x-paystack-signature`, writes to `billing_webhook_events`, and transitions `subscriptions` + `payment_transactions`.
- `GET /api/billing/subscription` — Returns current membership, next renewal date, usage allowances (`M12`), and invoice history (`M13`).
- `POST /api/billing/subscription/cancel` — Sets `cancelAtPeriodEnd = true` (transparent, zero dark-pattern cancellation `M15`).
- `POST /api/billing/subscription/resume` — Clears `cancelAtPeriodEnd` prior to period end.
- `POST /api/organizations/inquiries` — Public endpoint for institutional / B2B requests (`M33`).

---

## 7. Creator Ecosystem & Marketplace (Progressive Rollout)

Creators progress through three structured levels inside the Creator Studio (`/creator`):
1. **Level 1 — Custom Rules & Variants:** Fork `GridPulse` parameters (grid size, energy regen, tick cap) and host custom rooms.
2. **Level 2 — Declarative Games (`@codearena/sdk`):** Build original deterministic 2D games in TypeScript with automated determinism & timeout verification.
3. **Level 3 — Community Ladders & Commerce:** Launch ranked community seasons, paid courses, or entry-verified tournaments with a **provisional 15% platform commission** (85% creator share) settled via a double-entry ledger (`creator_ledger_entries`) once payouts launch.

---

## 8. Progressive Implementation Roadmap (7 Stages)

1. **Stage 1 — Pricing & Entitlement Foundation:** Seed `billing_plans`, `billing_prices`, `packages/entitlements`, and ship `/pricing` (`M02–M03`) + landing page pricing (`M01`).
2. **Stage 2 — Paystack Checkout & Webhooks (Nigeria Launch):** Ship `/checkout` (`M07–M10`), Paystack Hosted Checkout, webhook inbox, and `/settings/billing` (`M11–M16`).
3. **Stage 3 — Metered Usage & Contextual Upgrades:** Enforce `reserveUsage()` on Studio runs, saved bots, and AI reviews with non-intrusive upgrade dialogs (`M06`).
4. **Stage 4 — AI Intelligence (`packages/intelligence`):** Launch post-match Coding Duel & Bot Battle diagnostic reviews via Vercel AI SDK.
5. **Stage 5 — Creator Beta (`/creator`):** Enable Creator tier onboarding (`M18`), custom rulesets, and `@codearena/sdk` sandbox publishing.
6. **Stage 6 — Organizations & Institutions (`/organizations`):** Activate Better Auth Organization workspaces, cohorts, and institutional billing (`M32–M33`).
7. **Stage 7 — International Expansion & Marketplace:** Enable Stripe Billing for `US/GB/EU/IN`, Paystack `GH/ZA`, and creator payout ledgers.
