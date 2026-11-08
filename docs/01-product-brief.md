# 01 — Product Brief

## Name
**Foundation** (working title; configurable in settings).

## One sentence
A quiet, black-and-white place to see today, tick what matters, write a line about how it went, and watch six months of discipline accumulate.

## User
One person. Single-user, private, self-hosted. No sign-up, no teams, no sharing, no social.

## Primary jobs
1. **Today** — see the few things that matter today and tick them.
2. **Reflect** — leave a short comment on any goal, task, or day.
3. **Progress** — see how each pillar is moving, weekly and across the season.
4. **Motivation** — read one daily line that reminds why this season exists.
5. **Review** — every Sunday, a one-screen scorecard and a prompt to write the review.

## Principles
- **Minimal beyond reason.** If a screen has more than one idea, split it or cut it.
- **Customizable by data.** Pillars, goals, habits, targets, quotes, theme, and labels are all editable in-app and stored in MongoDB.
- **Calm, not gamified.** No confetti, no points, no leaderboards. A streak is a quiet number, not a trophy.
- **Honest, not punishing.** Missed days are shown plainly, without red alarms or guilt copy.
- **Private by default.** Habits can be marked *private*: their labels are hidden on the dashboard and shown only inside the detail view.

## Core objects
- **Season** — a dated period (default: Jul 1 → Dec 31, 2026) with a mission statement.
- **Pillar** — a life area (Health, Faith, Career, Build, Communication, Finance, Character). Has a weight, an icon, a short description.
- **Goal** — a measurable outcome inside a pillar, with optional sub-steps (checklist) and a target date.
- **Habit** — a recurring action with a cadence (daily, N per week, weekly) and a target.
- **Check-in** — one tick of a habit or goal step on a date.
- **Note** — a comment attached to a goal, habit, day, or week.
- **Weekly Scorecard** — a configurable set of targets (e.g. Coding hours 10–15), logged each week.
- **Rule** — a short principle shown in rotation (e.g. "Health before hustle").
- **Quote** — the daily motivation library.

## Non-goals (v1)
Notifications, mobile native app, calendar sync, AI chat, multi-user, analytics beyond what's listed, gamification.

## Success
You open it every morning and every evening for 30 days without it feeling like a chore.
