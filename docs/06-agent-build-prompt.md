# 06 — Master Build Prompt

Paste everything below into your coding agent. Make sure `/docs` contains files 01–05.

---

You are a senior full-stack engineer and product designer. Build **Foundation**, a single-user, insanely minimal, Apple-inspired personal tracking web app.

**Read these files in order before writing any code:**
1. `/docs/01-product-brief.md`: what and why
2. `/docs/02-architecture.md`: stack and structure
3. `/docs/03-data-model-api.md`: MongoDB schemas and actions
4. `/docs/04-ui-design-system.md`: tokens, shapes, screens
5. `/docs/05-content-seed.md`: seed data

Where files conflict, priority is: 04 for visuals, 03 for data, 02 for structure, 01 for scope.

## Before coding
Write a short plan (max 25 lines): the folder tree, the list of components, and any risks. Then critique it against the design doc: remove anything that adds weight without serving the "minimal, calm, black-and-white" direction. State what you cut. Then begin.

## Build in phases. Stop after each phase and summarize what exists and how to run it.

**Phase 1: Foundation**
Next.js + TS + Tailwind, CSS tokens (light/dark), SF font stack, `db.ts`, models, Zod schemas, auth (passphrase, cookie, middleware), login screen.

**Phase 2: Data and seed**
All Mongoose models and indexes, `lib/dates.ts` and `lib/streaks.ts` with unit tests, `scripts/seed.ts` that loads the JSON from `05-content-seed.md`.

**Phase 3: Today**
Shell and navigation, hero numeral, daily quote (deterministic rotation), habit rows with optimistic ticks, value-stepper sheet, one-line day note.

**Phase 4: Season, Pillar, Goal**
Season ring, pillar cards, pillar page, goal page with steps and a comment thread.

**Phase 5: Week and Journal**
Scorecard, Sunday review sheet, past-weeks circles, journal list with search and filter.

**Phase 6: Settings (full customization)**
CRUD with drag-reorder for pillars, goals, steps, habits, scorecard targets, rules, quotes. Appearance controls (mode, corner softness, text weight). Privacy toggles. Export and import with dry-run preview.

**Phase 7: Polish**
Reduced motion, focus states, empty states, toasts, mobile safe areas, Lighthouse pass, Playwright smoke test, README with setup and deploy steps, Dockerfile.

## Hard rules
- Strictly black, white, and greys. No accent color unless `theme.accent` is set.
- Large thin San Francisco type; sentence case; no all-caps labels; no emoji in UI.
- Rounded, concentric, hierarchical radii (different sizes for different elements). No heavy shadows.
- All SVG icons hand-authored inline components. No icon library, no images.
- Zero hard-coded user content in components; everything comes from MongoDB.
- Dates are local-date strings in `APP_TIMEZONE`. Weeks run Monday to Sunday.
- Server Components for reads, Server Actions for writes, Zod on every input.
- No gamification: no confetti, points, badges, or red "failure" states.
- Private habits and goals are masked on the dashboard per settings.
- Keep runtime dependencies under 15. Justify any addition in one line.
- TypeScript strict, no `any`.

## Definition of done
`npm run seed && npm run dev`, then log in, tick a habit, add a note, edit a pillar in Settings, reload. Everything persists in MongoDB. Light and dark modes both look intentional. Today loads in under a second on mobile.

Begin with the plan.
