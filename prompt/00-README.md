# Foundation — Prompt Pack

A personal, minimal, Apple-inspired tracker for **The Foundation Season** (Jul → Dec 2026).

## Files

| File | Purpose |
|---|---|
| `01-product-brief.md` | What the app is, who it is for, what it never becomes |
| `02-architecture.md` | Stack, folder structure, auth, rendering, deployment |
| `03-data-model-api.md` | MongoDB collections, schemas, API routes, customization model |
| `04-ui-design-system.md` | Tokens, type, shape, motion, every screen and component |
| `05-content-seed.md` | Your pillars, goals, scorecard, rules, motivation library (as seed JSON + copy) |
| `06-agent-build-prompt.md` | The master prompt: paste this into your coding agent along with the others |

## How to use

1. Put all six files in a `/docs` folder in an empty repo.
2. Open your coding agent (Claude Code, Cursor, etc.).
3. Paste the contents of `06-agent-build-prompt.md`. It tells the agent to read the other files in order and build in phases.
4. Review after each phase. Do not let the agent skip ahead.

## Guiding rule

Ship the smallest version that you will open every day. Customization lives in the database, not in code, so you never have to redeploy to change a goal.
