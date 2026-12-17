# My Bots, Create Bot Wizard & Game Documentation (`S06`, `S07`, `S19`)

## Routes Covered
- `/studio/bots` (`S06` — Bot Project Library)
- `/studio/bots/new` (`S07` — 4-Step Create Bot Wizard)
- `/studio/docs/[gameSlug]` (`S19` — GridPulse Game Documentation)

## Key Features
1. **My Bots (`S06`):** Project library showing storage allowance (`8 / 30 Pro` or `3 / 3 Free`), search/language/status filters, Import Source (`bot.py / .js / .ts`) & free Export Source, and clear separation between `Draft` and `Deployed` versions.
2. **4-Step Create Bot Wizard (`S07`):**
   - Step 1: Select Game (`GridPulse`)
   - Step 2: Select Language (`Python`, `JavaScript`, `TypeScript`)
   - Step 3: Choose Starting Template (`Beginner Starter`, `Wanderer`, `Greedy Collector`, `Minimal Interface`)
   - Step 4: Name & Create Bot → navigates straight into `/studio/gridpulse/[botId]`.
3. **Game Documentation (`S19`):** Free, versioned `GridPulse` reference covering 15×15 grid rules, actions (`MOVE`, `DASH`, `PULSE`, `WAIT`), energy cap (`6`), `100ms` tick limit, state JSON schema, and copyable Python/JS/TS starters.
