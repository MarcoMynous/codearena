# CodeArena — Monetization, Regional Pricing, Membership & Billing Screens

> **Design System:** Option C — Editorial Stone (`#F7F6F3`) + Signal Orange (`#F97316`) + Cobalt (`#2563EB`) + Ink (`#111111`)
> **Architecture Reference:** [05-saas-and-monetization.md](file:///Users/marco/Desktop/software/code-arena/docs/05-saas-and-monetization.md)

---

## Screen Inventory & Subfolder Map

| Folder | Screen IDs | Routes Covered | Prototype & Preview |
| :--- | :---: | :--- | :--- |
| `pricing/` | `M02`, `M03` | `/pricing` (Public Regional Pricing, Country/Currency Switcher, Monthly/Annual Toggle, Feature Matrix, Organizations Callout, Never-Pay-to-Win Guarantee, FAQ) | [pricing.md](file:///Users/marco/Desktop/software/code-arena/docs/screens/monetization/pricing/pricing.md) · [pricing.html](file:///Users/marco/Desktop/software/code-arena/docs/screens/monetization/pricing/pricing.html) · [pricing.png](file:///Users/marco/Desktop/software/code-arena/docs/screens/monetization/pricing/pricing.png) |
| `checkout/` | `M07`–`M10` | `/checkout`, `/checkout/verify`, `/checkout/success`, `/checkout/failed` (Paystack Hosted Checkout Summary + Verification Pending, Verified Success, Failure Recovery) | [checkout.md](file:///Users/marco/Desktop/software/code-arena/docs/screens/monetization/checkout/checkout.md) · [checkout.html](file:///Users/marco/Desktop/software/code-arena/docs/screens/monetization/checkout/checkout.html) · [checkout.png](file:///Users/marco/Desktop/software/code-arena/docs/screens/monetization/checkout/checkout.png) |
| `billing/` | `M06`, `M11`–`M16` | `/settings/billing` (Current Membership, Usage & Limits `M12`, Billing History `M13`, Change Plan `M14`, Cancellation Modal `M15`, Payment Recovery Banner `M16`, Contextual Upgrade Dialog `M06`) | [billing.md](file:///Users/marco/Desktop/software/code-arena/docs/screens/monetization/billing/billing.md) · [billing.html](file:///Users/marco/Desktop/software/code-arena/docs/screens/monetization/billing/billing.html) · [billing.png](file:///Users/marco/Desktop/software/code-arena/docs/screens/monetization/billing/billing.png) |
| `creator-and-orgs/` | `M18`, `M32`, `M33` | `/creator` (Creator Overview & 3-Level Studio Progression) + `/organizations` & `/organizations/contact` (Institutional Landing & Inquiry Form) | [creator-and-orgs.md](file:///Users/marco/Desktop/software/code-arena/docs/screens/monetization/creator-and-orgs/creator-and-orgs.md) · [creator-and-orgs.html](file:///Users/marco/Desktop/software/code-arena/docs/screens/monetization/creator-and-orgs/creator-and-orgs.html) · [creator-and-orgs.png](file:///Users/marco/Desktop/software/code-arena/docs/screens/monetization/creator-and-orgs/creator-and-orgs.png) |
| `../landing-page/` | `M01` | `/` (Landing Page Pricing Section synced to Free `₦0` / Pro `₦8,000` / Creator `₦25,000` + Country & Billing Toggle) | [landing-page.html](file:///Users/marco/Desktop/software/code-arena/docs/screens/landing-page/landing-page.html) · [landing-page.png](file:///Users/marco/Desktop/software/code-arena/docs/screens/landing-page/landing-page.png) |

---

## Core Design & Product Guardrails

1. **Zero Dark Patterns:** No fake countdown timers, no "only 2 spots left", no hidden cancellation flows (`M15` is a clear 2-click self-serve action that preserves access until period end).
2. **Never Pay-to-Win:** Every pricing surface explicitly confirms that Free and Paid accounts share identical `100ms` bot tick budgets, identical duel judging rules, and identical ELO formulas.
3. **Server-Authoritative Verification:** `M08` (Verification Pending) never trusts URL query params; it waits for signed Paystack webhook confirmation (`charge.success`) before displaying `M09` (Verified Success).
4. **Honest Availability Labels:** Nigeria (`NGN`) via Paystack is live at launch; international currencies (`USD`, `GBP`, `EUR`, `INR`, `GHS`, `ZAR`), Creator Marketplace payouts, and Stripe Billing are clearly badged as planned / provisional where applicable.
