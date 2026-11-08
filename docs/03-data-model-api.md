# 03 — Data Model & Server Actions

All documents include `createdAt`, `updatedAt`. All IDs are Mongo ObjectIds. Single user, so no `userId` is required, but include `ownerId: string` defaulting to `"me"` so multi-user is possible later.

## Collections

### settings (one document)
```ts
{
  appName: string                 // "Foundation"
  mission: string
  timezone: string                // "Africa/Accra"
  weekStartsOn: 1                 // Monday
  reviewDay: 0                    // Sunday
  theme: {
    mode: "light" | "dark" | "system"
    radiusScale: "soft" | "round" | "pill"
    textWeight: "ultralight" | "thin" | "light"
    accent: string | null         // null = pure black/white
  }
  motivation: {
    mode: "daily-rotate" | "random" | "pinned"
    pinnedQuoteId?: ObjectId
    showOnToday: boolean
  }
  privacy: { hidePrivateOnDashboard: boolean }
}
```

### seasons
```ts
{ name, startDate: "YYYY-MM-DD", endDate: "YYYY-MM-DD", mission, active: boolean }
```

### pillars
```ts
{
  seasonId, slug, name, summary,
  icon: string,                   // key of an SVG in /components/svg
  order: number,
  weight: number,                 // 1–10, used in overall progress
  isPrivate: boolean,
  archived: boolean
}
```

### goals
```ts
{
  pillarId, title, description,
  kind: "outcome" | "skill" | "project",
  steps: [{ id, title, done: boolean, doneAt?: Date }],
  targetDate?: "YYYY-MM-DD",
  status: "not-started" | "in-progress" | "done" | "paused",
  manualProgress?: number,        // 0–100 override; otherwise computed from steps
  order: number,
  archived: boolean
}
```
Progress = `manualProgress` if set, else `doneSteps / totalSteps`, else 0 or 100 by status.

### habits
```ts
{
  pillarId, title,
  cadence: { type: "daily" } | { type: "weekly-count", times: number } | { type: "weekdays", days: number[] },
  target?: { unit: string, min?: number, max?: number },   // e.g. hours, sessions
  isPrivate: boolean,
  order: number,
  archived: boolean
}
```

### checkins
```ts
{ habitId?, goalId?, stepId?, date: "YYYY-MM-DD", value?: number, done: boolean }
```
Unique index on `(habitId, date)` and `(goalId, stepId, date)`.

### notes
```ts
{
  targetType: "goal" | "habit" | "day" | "week" | "pillar",
  targetId?: ObjectId,
  date?: "YYYY-MM-DD",
  week?: "YYYY-Www",
  body: string,                   // plain text, max 2000 chars
  mood?: 1 | 2 | 3 | 4 | 5        // optional, shown as five small dots
}
```

### scorecardTargets
```ts
{ seasonId, label, unit?, min?: number, max?: number, kind: "count" | "hours" | "boolean" | "text", order, linkedHabitId? }
```

### scorecardEntries
```ts
{ week: "YYYY-Www", targetId, value: number | boolean | string, met: boolean }
```

### rules
```ts
{ seasonId, text, order }
```

### quotes
```ts
{ text, source?: string, tags: string[], active: boolean }
```
Daily rotation: deterministic by date, `index = hash(date) % activeQuotes.length`, so the same day always shows the same line.

## Indexes
`checkins(date)`, `checkins(habitId,date) unique`, `notes(targetType,targetId)`, `notes(date)`, `scorecardEntries(week,targetId) unique`.

## Server actions (no REST for core flows)
```
toggleHabit(habitId, date)
setHabitValue(habitId, date, value)
toggleStep(goalId, stepId)
addNote({ targetType, targetId?, date?, week?, body, mood? })
editNote(id, body)    deleteNote(id)
upsertScorecardEntry(week, targetId, value)
createPillar / updatePillar / reorderPillars / archivePillar
createGoal / updateGoal / reorderGoals / archiveGoal
createHabit / updateHabit / archiveHabit
createQuote / updateQuote / deleteQuote
updateSettings(partial)
importData(json, { dryRun })   exportData()
```
Every action: authenticate, Zod-validate, write, `revalidatePath`, return `{ ok, error? }`.

## Computed values (pure functions in `lib/streaks.ts`)
- `currentStreak(habit, checkins, today)`: consecutive satisfied periods ending today or yesterday.
- `weekCompletion(habit, week)`: done / expected for the cadence.
- `pillarProgress(pillar)`: weighted mean of goal progress and habit weekly completion.
- `seasonProgress()`: time elapsed vs. weighted progress, shown as two quiet numbers, never as a verdict.
- Rule "never miss two days in a row": flag a habit as *at risk* when yesterday was missed and today is not yet done.
