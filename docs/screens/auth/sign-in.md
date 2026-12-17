# Screen Spec — Sign-In Page (`/sign-in`)

![CodeArena Sign-In Page](./sign-in.png)

- **Route:** `/sign-in` (also rendered in compact modal form over `/studio` during Play-First onboarding)
- **Live Interactive Prototype:** [sign-in.html](./sign-in.html)
- **Next Screen in Flow:** [magic-link-sent.md](./magic-link-sent.md)
- **Design System:** Option C — Editorial Stone (`#F7F6F3`) + Signal Orange (`#F97316`) + Ink (`#111111`) (see [design.md](../../../design/design.md))

---

## 1. Purpose & Flow

CodeArena uses **100% passwordless authentication** via **Better Auth (Magic Link plugin)** and **Nodemailer**.
- Both returning players and brand-new users use this single email-only screen—new accounts are provisioned automatically when they click the link.
- If the user arrived from `/studio` with an unsaved anonymous bot in `localStorage`, the green `● Studio draft preserved locally` pill reassures them that their code will not be lost.

---

## 2. Layout & Components

### Minimal Header (`60px`)
- Left: CodeArena 4-diamond Signal Orange & Ink logo linking to `/`.
- Right: `<- Back to Landing` ghost link.

### Centered Split Card (`max-width: 920px`, `18px` radius, `1px solid #E5E5E0`, `Modal` shadow)
- **Left Pane (`1.05fr` — Email Entry Form):**
  - **Draft Preserved Pill (conditional):** `#ECFDF5` fill, `#A7F3D0` border, `#059669` `JetBrains Mono` text (`● Studio draft preserved locally`). Shown only when a `localStorage` bot draft exists.
  - **Headline:** `Sign in to CodeArena` (`Space Grotesk` 700, `30px`).
  - **Subtitle:** *"Enter your email address and we'll send you a one-click Magic Link. New accounts are created automatically."*
  - **Email Input:** `44px` height, `9px` radius, `1.5px solid #E5E5E0`, focus border `#F97316` with `rgba(249,115,22,0.14)` ring. Auto-focused on desktop.
  - **Primary Action:** Full-width `#111111` Ink button (`44px` height): `Send Magic Link ->`. Shows inline spinner (`Sending link...`) while `POST /api/auth/sign-in/magic-link` is in flight.
  - **Security Callout Box:** `#F7F6F3` surface with emerald shield icon: *"Zero passwords stored. Powered by Better Auth & Nodemailer with single-use signed tokens that expire in 10 minutes."*
  - **Legal Footer:** Terms & Fair Play Policy links.
- **Right Pane (`0.95fr` — Contextual Arena Preview, hidden `< 820px`):**
  - Warm stone `#F7F6F3` panel with `1px solid #E5E5E0` left divider.
  - Mini `GridPulse 1v1` territory preview (`#F97316` vs `#2563EB` + `#10B981` orbs) + compact `decide(state)` Python snippet.
  - 3 emerald checkmark bullets explaining what signing in unlocks (sync draft bot, 24/7 ELO ladder, private 1v1 lobbies).

---

## 3. States & Validation

| State | Behavior |
| :--- | :--- |
| **Empty / Invalid Email** | Inline rose (`#E11D48`) helper text below input: *"Enter a valid email address."* |
| **Submitting** | Input disabled, button switches to `Sending Magic Link...` with spinner. |
| **Rate Limited (429)** | Inline amber notice: *"Too many requests. Please wait a minute before trying again."* |
| **Success (200)** | Redirects immediately to `/sign-in/sent?email=<encodedEmail>&next=<callbackUrl>`. |

---

## 4. Backend Wiring (`Better Auth` + `Nodemailer`)

- **Endpoint:** `POST /api/auth/sign-in/magic-link` (Better Auth client `authClient.signIn.magicLink({ email, callbackURL })`).
- **Email Dispatch:** `packages/auth` calls the Nodemailer SMTP transport (in local dev, captured cleanly by **Mailpit** at `http://localhost:8025`).
