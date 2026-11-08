# 04 — UI Design System

**Direction:** Apple-level restraint. Black, white, and a ladder of greys. Large thin San Francisco type. Soft continuous curves. Generous air. The interface should feel like a printed card made of light.

Spend boldness in **one place**: the giant, thin date/greeting numerals on Today. Everything else stays quiet.

## Tokens (CSS variables)

### Color — strictly monochrome
```
--bg:            #FFFFFF
--surface:       #F5F5F7      /* cards, inputs */
--surface-2:     #EBEBED      /* pressed, track of rings */
--line:          #E5E5EA      /* 1px hairlines, used rarely */
--text:          #000000
--text-2:        #6E6E73      /* secondary */
--text-3:        #A1A1A6      /* tertiary, placeholders */
--ink-inverse:   #FFFFFF

/* dark */
--bg:            #000000
--surface:       #1C1C1E
--surface-2:     #2C2C2E
--line:          #38383A
--text:          #FFFFFF
--text-2:        #98989D
--text-3:        #636366
```
No accent color by default. Completion is shown by **fill**: empty ring/circle → solid black (or white in dark). `theme.accent` may override but ships as `null`.

### Typography
```
font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text",
             "Helvetica Neue", Inter, system-ui, sans-serif;
font-feature-settings: "tnum" 1, "ss01" 1;   /* tabular numbers */
letter-spacing: -0.02em on large text, -0.01em on body
```
| Role | Size | Weight | Line height |
|---|---|---|---|
| Hero numeral | clamp(96px, 18vw, 200px) | 100 (Ultralight) | 0.9 |
| Display | clamp(40px, 7vw, 72px) | 200 (Thin) | 1.02 |
| Title | 28px | 300 | 1.15 |
| Headline | 20px | 500 | 1.3 |
| Body | 17px | 400 | 1.47 |
| Caption | 13px | 400 | 1.35 |

Rules: sentence case everywhere. No all-caps labels. No letter-spaced eyebrows. Numbers are always tabular. Line length ≤ 60 characters for notes.

### Shape — everything curved
```
--r-xs: 10px    /* chips, small inputs */
--r-sm: 16px    /* buttons, list rows */
--r-md: 24px    /* cards */
--r-lg: 32px    /* sheets, hero cards */
--r-pill: 999px
```
Use **continuous corners** (`corner-shape: squircle` where supported; otherwise a clip-path or SVG squircle fallback for cards). Nested radii must be concentric: inner radius = outer radius − padding.

Different elements get different radii by hierarchy: do not apply one radius everywhere.

### Elevation
No drop-shadow stacks. Use fill contrast (`surface` on `bg`) instead of shadows. The only shadow is a single very soft one on floating sheets: `0 30px 80px rgba(0,0,0,0.12)`.

### Spacing
8px base. Page gutters: 24px mobile, 64px desktop. Max content width 720px (Today) and 960px (Season). Vertical rhythm between sections: 64–96px.

### Motion
- Default: 240ms, `cubic-bezier(0.22, 1, 0.36, 1)`.
- Allowed motion: tick fill (circle draws in, 280ms), ring progress animating on change, sheet slide-up, number count-up once on Season load.
- One orchestrated moment: on Today first paint, the hero numeral fades from 0 to 1 over 600ms. Nothing else animates on load.
- No hover lifts. Hover = subtle `surface-2` fill. Press = scale(0.98).
- Respect `prefers-reduced-motion`: all motion becomes instant.

## SVG language
All SVGs hand-drawn in code: 24×24 grid, 1.5px stroke, round caps and joins, `currentColor`, no fills except for the completed state.
Required marks:
- **Check**: circle (24px, 1.5px stroke). Completed: filled solid, with a thin check drawn by stroke-dashoffset.
- **Ring**: circular progress, 4px track `surface-2`, 4px progress stroke `text`, round linecap.
- **Pillar icons** (one per default pillar, abstract and geometric): Health (a single pulse line in a circle), Faith (crescent and a small dot), Career (three stacked arcs), Build (a cube outline), Communication (an open arc speech form), Finance (a coin as two concentric circles), Character (a vertical line over a horizon).
- **Streak mark**: a small solid dot per consecutive day, max 7 shown, then a number.
- Also: plus, chevron, close, note, calendar, settings, drag handle, eye/eye-off (privacy).

## Layout & screens

### Shell
Mobile: bottom floating pill tab bar (Today, Season, Week, Journal, Settings) with blur background `backdrop-filter: blur(20px) saturate(180%)` over `bg` at 80% opacity. Icons only, label appears for active tab.
Desktop: left rail 88px, icons only, the page centered. No top bar.

### Today (`/`)
```
Saturday                      ← title, text-2, weight 300
7                             ← HERO numeral, ultralight (day of month)
November 2026 · Day 130 of 184 ← caption, text-2 (the only dot-joined line; remove if it feels busy)

"One quote, large and thin."   ← Display, weight 200, max 3 lines
                      — source ← caption

[ ○  Morning routine            🔥 12 ]   ← habit row (surface, r-sm)
[ ○  Qur'an                     🔥 40 ]
[ ◐  Coding   2 / 3 h              ]     ← value habits open a small stepper sheet
...
Goal steps due this week (max 3)

[ Write a line about today… ]   ← one-line note field, expands on focus
```
- Rows: 64px tall, label left, streak right, whole row tappable, check circle on the left.
- Private habits show a neutral dot and the label "Private" unless tapped (long-press or tap eye). The label is whatever the user set.
- Empty day: "Nothing scheduled. Add a habit in Settings."

### Season (`/season`)
- Top: overall progress as a single large ring (200px) with the percentage in hero thin numerals, and beneath it two quiet lines: "Time elapsed 71%" and "Progress 38%". No judgment copy.
- Grid of pillar cards (2 columns desktop, 1 mobile), each: icon, name, small ring, one-line summary. r-md, `surface` fill.
- Tap a pillar → `/pillar/[slug]`.

### Pillar
Large icon, title (Display), summary, list of goals each with a thin horizontal progress line (2px, rounded) and fraction. Habits below. A notes section at the bottom.

### Goal
Title (Display), status control (segmented, pill), target date, steps as checklist rows, progress line, **Comments** thread (newest first, each comment: date caption, body, optional five mood dots), add-comment field fixed at bottom.

### Week (`/week`)
- Header: "Week 45" Display, date range caption.
- Scorecard as list rows: label, target caption, value stepper, a filled dot if met. No red. Unmet is simply an empty dot.
- Sunday (or any day via a button): "Review" opens a sheet with three fixed prompts (customizable): *What moved forward? What slipped? One change for next week.* Saved as a `week` note.
- Previous weeks: a horizontal row of 12 small circles (filled = most targets met), tappable.

### Journal
Chronological list of every note, grouped by month, each showing its parent (goal/habit/day) as caption. Search field (pill). Filter chips by pillar (pill, `surface`).

### Settings
Grouped lists (iOS style), r-md groups with hairline separators:
- General (name, mission, season dates, timezone)
- Pillars (reorder with drag handle, edit, weight, privacy, archive)
- Goals & steps, Habits, Scorecard targets, Rules, Quotes (add, edit, toggle active)
- Appearance (light/dark/system, corner softness, text weight)
- Privacy, Data (export, import, reset)
Every editor opens as a bottom sheet (r-lg top corners) with large thin field labels.

### Login
Centered. A single pill-shaped passphrase field, large thin title, nothing else.

## Components checklist
Button (filled black pill, secondary `surface` pill, text), Field (borderless `surface` fill, r-sm, focus ring 2px `text` at 20% opacity), Sheet, SegmentedControl, Toggle (iOS style), Stepper, Ring, CheckCircle, ProgressLine, ListRow, Chip, EmptyState, Toast (small pill at bottom: "Saved").

## Microcopy
Plain, short, sentence case, active verbs. "Add note", not "Submit". Errors say what happened and what to do. Empty states invite action. No exclamation marks, no emoji in UI, no streak-loss shaming.

## Responsive
Mobile-first at 390px. Breakpoints at 768 and 1200. Touch targets ≥ 44px. Safe-area insets respected for the tab bar.

## Accessibility
AA contrast in both modes, semantic HTML (`button`, `ul`, `section`), `aria-pressed` on ticks, visible focus, reduced motion respected, no information conveyed by color alone (it is monochrome, so fill state is the signal).
