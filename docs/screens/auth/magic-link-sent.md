# Screen Spec — Magic Link Sent Page (`/sign-in/sent`)

![CodeArena Magic Link Sent Page](./magic-link-sent.png)

- **Route:** `/sign-in/sent?email=<email>&next=<callbackUrl>`
- **Live Interactive Prototype:** [magic-link-sent.html](./magic-link-sent.html)
- **Previous Screen in Flow:** [sign-in.md](./sign-in.md)
- **Design System:** Option C — Editorial Stone (`#F7F6F3`) + Signal Orange (`#F97316`) + Ink (`#111111`) (see [design.md](../../../design/design.md))

---

## 1. Purpose & Flow

Confirms that **Better Auth** generated a signed single-use token and **Nodemailer** dispatched the Magic Link email, removes all ambiguity about what to do next, and prevents accidental double-sends with a live resend cooldown timer.

---

## 2. Layout & Components

### Minimal Header (`60px`)
- Left: CodeArena logo linking to `/`.
- Right: `<- Back to Sign in` link returning to `/sign-in`.

### Centered Confirmation Card (`max-width: 470px`, `18px` radius, `1px solid #E5E5E0`, `Modal` shadow)
- **Animated Mail Icon Badge:** `64×64px` `#FFF7ED` rounded square with `#F97316` Lucide mail icon and a softly pulsing `#FED7AA` outer ring (`2.6s` loop).
- **Status Pill:** `#ECFDF5` emerald pill: `✓ MAGIC LINK DISPATCHED`.
- **Headline:** `Check your inbox` (`Space Grotesk` 700, `28px`).
- **Recipient Display:** *"We sent a one-click sign-in link via Nodemailer to"* + monospace `#F5F5F4` email chip (`alex@codearena.dev`).
- **Quick Inbox Shortcuts (2-column row):**
  - `Open Gmail ↗` (`https://mail.google.com`)
  - `Open Outlook ↗` (`https://outlook.live.com`)
  - *(In local development mode `NODE_ENV=development`, an extra subtle dev link can point to Mailpit `http://localhost:8025`.)*
- **Telemetry / Expectation Box (`#F7F6F3`, `1px solid #E5E5E0`):**
  - `Link expires in` → `10:00 min`
  - `Destination after click` → `/dashboard` (or `/studio` if coming from Training Ground)
  - `Studio draft status` → `Synced on login` (emerald)
- **Resend Cooldown Row:**
  - Starts with a 30-second countdown (`Resend in 28s`, button disabled).
  - Once `0s` is reached, activates Signal Orange `Resend Magic Link` button which re-triggers `authClient.signIn.magicLink()` and resets the 30s timer.
- **Footer Switch Link:** Full-width bottom link `<- Use a different email address` returning to `/sign-in`.

---

## 3. Edge Cases & Verification States

| Scenario | UI Handling |
| :--- | :--- |
| **User clicks valid Magic Link** | Better Auth verifies token, sets HTTP-only session cookie, syncs any `localStorage` studio draft via `POST /api/bots`, and redirects to `callbackURL` (`/dashboard` or `/studio`). |
| **Link Expired (> 10 min) or Already Used** | Redirects to `/sign-in?error=expired` showing an inline rose banner: *"That Magic Link has expired or was already used. Request a fresh one below."* |
| **User refreshes `/sign-in/sent` with no `email` param** | Safely redirects back to `/sign-in`. |
