# Checkout & Payment Verification (`M07`–`M10`) — `/checkout`

## Purpose
Focused, distraction-free checkout summary that hands payment collection off to **Paystack Hosted Checkout** and handles asynchronous server-side webhook verification cleanly.

## Interactive States Covered
- **`M07` — Checkout Summary (`/checkout`):** Two-column layout. Left: selected plan (`CodeArena Pro`), billing interval toggle (`Monthly ₦8,000` / `Annual ₦80,000`), account identity (`alex@codearena.dev`), payment provider badge (`Paystack · Cards, Bank Transfer, USSD`), and primary CTA `Continue to Paystack →`. Right: sticky Order Summary card with minor-unit breakdown, renewal date, and "Cancel anytime" reassurance.
- **`M08` — Payment Verification Pending (`/checkout/verify`):** Shown immediately on redirect back from Paystack. Explains that CodeArena is verifying the signed webhook (`charge.success`) with Paystack before activating entitlements.
- **`M09` — Verified Payment Success (`/checkout/success`):** Shown only after server confirmation. Displays receipt reference (`CA-NG-89421`), activated entitlements summary, and direct CTAs to Dashboard & Studio.
- **`M10` — Payment Failed / Cancelled (`/checkout/failed`):** Calm error state with exact reason (e.g., card declined or session cancelled), zero double-charge reassurance, and 1-click retry.
