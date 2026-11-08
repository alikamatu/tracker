# 02 — Architecture

## Stack
- **Framework:** Next.js 15 (App Router) + TypeScript (strict)
- **Styling:** Tailwind CSS v4 with CSS variables for all tokens
- **Database:** MongoDB Atlas (free tier is enough) via **Mongoose**
- **Validation:** Zod on every API input and on every settings form
- **Auth:** single-user passphrase. Hashed passphrase in env (`APP_PASSPHRASE_HASH`, bcrypt). On login, issue a signed, httpOnly, secure, sameSite=lax cookie (JWT via `jose`, 30-day expiry). Middleware protects everything except `/login`.
- **State:** Server Components for reads, Server Actions for writes, `useOptimistic` for ticks so they feel instant. No Redux, no heavy client state library.
- **Icons/graphics:** hand-authored inline SVG components (no icon packs). 1.5px strokes, round caps.
- **Font:** system San Francisco stack (see UI doc). No web font downloads.
- **Hosting:** Vercel (app) + MongoDB Atlas. A `Dockerfile` is also provided so it can be self-hosted.

## Environment variables
```
MONGODB_URI=
APP_PASSPHRASE_HASH=
SESSION_SECRET=
APP_TIMEZONE=Africa/Accra
```

## Folder structure
```
/docs                      ← these prompt files
/src
  /app
    /(app)
      layout.tsx           ← shell: nav, theme, grain-free white canvas
      page.tsx             ← Today
      /season/page.tsx     ← Season overview (pillars, progress rings)
      /pillar/[slug]/page.tsx
      /goal/[id]/page.tsx
      /week/page.tsx       ← Weekly scorecard + Sunday review
      /journal/page.tsx    ← all notes, chronological
      /settings/...        ← every customization screen
    /login/page.tsx
    /api/...               ← only for export/import and health
  /components
    /ui                    ← Button, Sheet, Field, Toggle, Ring, Check, etc.
    /svg                   ← icon set + illustration marks
    /today /season /week   ← feature components
  /lib
    db.ts                  ← cached Mongoose connection
    auth.ts
    dates.ts               ← all date logic in APP_TIMEZONE, ISO week helpers
    streaks.ts             ← streak and completion math (pure functions, unit tested)
    seed.ts
    zod.ts
  /models                  ← Mongoose models
  /actions                 ← server actions per domain
/scripts
  seed.ts                  ← loads 05-content-seed.md JSON into MongoDB
```

## Rendering rules
- Today, Season, Week are server-rendered and dynamic (`no-store`).
- Ticks use optimistic UI, then `revalidatePath`.
- Everything must work with JavaScript slow or off for reads.

## Date handling (critical)
- Store check-ins by **local date string** `YYYY-MM-DD` in `APP_TIMEZONE`, never by UTC timestamp alone. This prevents a late-night tick landing on the wrong day.
- Weeks run **Monday → Sunday**. Sunday is review day.

## Customization architecture
All user-facing content comes from the database. Code contains no hard-coded pillar names, goal text, quotes, or targets. A single `Settings` document controls: app name, mission, season dates, theme tokens (accent: none by default, radius scale, type weight), week start, motivation behavior, and privacy options. Seeding is a one-time import that the user can edit or wipe at any time.

## Export / import
- `GET /api/export` returns the entire dataset as one JSON file.
- `POST /api/import` accepts the same shape (validated with Zod, dry-run preview first).
- Provide a one-click Markdown export of the journal.

## Quality floor
- Lighthouse performance 95+ on mobile.
- Keyboard accessible, visible focus ring, `prefers-reduced-motion` respected, AA contrast.
- Unit tests for `streaks.ts` and `dates.ts`. One Playwright test: login → tick → comment → reload → persists.
- No `any`. No unused dependencies. Fewer than 15 runtime dependencies total.
