import {
  addDays,
  getDayOfWeek,
  getSeasonDayStats,
  getWeekBounds,
  isoWeekToMonday,
} from "./dates";

export interface HabitCadence {
  type: "daily" | "weekly-count" | "weekdays";
  times?: number;
  days?: number[];
}

export interface HabitTarget {
  unit: string;
  min?: number;
  max?: number;
}

export interface HabitLike {
  _id: string;
  pillarId: string;
  title: string;
  cadence: HabitCadence;
  target?: HabitTarget | null;
  isPrivate?: boolean;
  archived?: boolean;
}

export interface CheckinLike {
  habitId?: string;
  goalId?: string;
  stepId?: string;
  date: string; // YYYY-MM-DD
  value?: number;
  done: boolean;
}

export interface GoalStepLike {
  id: string;
  title: string;
  done: boolean;
}

export interface GoalLike {
  _id: string;
  pillarId: string;
  title: string;
  steps: GoalStepLike[];
  status: "not-started" | "in-progress" | "done" | "paused";
  manualProgress?: number | null;
  archived?: boolean;
}

export interface PillarLike {
  _id: string;
  weight: number;
  archived?: boolean;
}

/**
 * Determines whether a single checkin satisfies a habit on a given day.
 */
export function isCheckinSatisfied(
  habit: Pick<HabitLike, "target">,
  checkin?: CheckinLike
): boolean {
  if (!checkin) return false;
  if (habit.target && typeof habit.target.min === "number" && habit.target.min > 0) {
    return (checkin.value ?? 0) >= habit.target.min || checkin.done;
  }
  return Boolean(checkin.done);
}

/**
 * Checks if a habit is scheduled on a specific date string.
 */
export function isHabitScheduledOnDate(
  habit: Pick<HabitLike, "cadence">,
  dateStr: string
): boolean {
  if (habit.cadence.type === "daily") return true;
  if (habit.cadence.type === "weekly-count") return true;
  if (habit.cadence.type === "weekdays") {
    const dow = getDayOfWeek(dateStr);
    return (habit.cadence.days ?? []).includes(dow);
  }
  return true;
}

/**
 * Computes consecutive satisfied periods ending today or yesterday.
 * - For `daily` and `weekdays`: counts consecutive scheduled days where the habit was satisfied.
 * - For `weekly-count`: counts consecutive satisfied days in a row OR consecutive weeks meeting target (plus active ticks in current week).
 */
export function currentStreak(
  habit: Pick<HabitLike, "cadence" | "target">,
  checkins: CheckinLike[],
  today: string
): number {
  const byDate = new Map<string, CheckinLike>();
  for (const c of checkins) {
    if (isCheckinSatisfied(habit, c)) {
      byDate.set(c.date, c);
    }
  }

  if (habit.cadence.type === "weekly-count") {
    const required = Math.max(1, habit.cadence.times ?? 1);
    const { monday: currentMonday } = getWeekBounds(today);

    const countInWeek = (mondayStr: string): number => {
      let count = 0;
      for (let i = 0; i < 7; i++) {
        const d = addDays(mondayStr, i);
        if (byDate.has(d)) count++;
      }
      return count;
    };

    let streak = 0;
    const currentWeekDone = countInWeek(currentMonday);
    if (currentWeekDone >= required) {
      streak += 1;
    }

    let cursorMonday = addDays(currentMonday, -7);
    for (let w = 0; w < 104; w++) {
      if (countInWeek(cursorMonday) >= required) {
        streak += 1;
        cursorMonday = addDays(cursorMonday, -7);
      } else {
        break;
      }
    }

    // If not yet a full week streak, show current week's completed sessions if > 0
    if (streak === 0 && currentWeekDone > 0) {
      return currentWeekDone;
    }
    return streak;
  }

  // Daily or weekdays cadence
  let streak = 0;
  let cursor = today;

  // If today is scheduled and not yet done, start checking from yesterday
  if (isHabitScheduledOnDate(habit, cursor) && !byDate.has(cursor)) {
    cursor = addDays(cursor, -1);
  }

  for (let i = 0; i < 400; i++) {
    if (!isHabitScheduledOnDate(habit, cursor)) {
      cursor = addDays(cursor, -1);
      continue;
    }
    if (byDate.has(cursor)) {
      streak += 1;
      cursor = addDays(cursor, -1);
    } else {
      break;
    }
  }

  return streak;
}

/**
 * Rule "never miss two days in a row":
 * Flag a habit as *at risk* when yesterday was a scheduled day that was missed,
 * and today is a scheduled day that is not yet done.
 */
export function isHabitAtRisk(
  habit: Pick<HabitLike, "cadence" | "target">,
  checkins: CheckinLike[],
  today: string
): boolean {
  if (habit.cadence.type === "weekly-count") {
    return false;
  }
  const yesterday = addDays(today, -1);
  if (
    !isHabitScheduledOnDate(habit, yesterday) ||
    !isHabitScheduledOnDate(habit, today)
  ) {
    return false;
  }

  const byDate = new Map<string, CheckinLike>();
  for (const c of checkins) {
    byDate.set(c.date, c);
  }

  const doneYesterday = isCheckinSatisfied(habit, byDate.get(yesterday));
  const doneToday = isCheckinSatisfied(habit, byDate.get(today));

  return !doneYesterday && !doneToday;
}

/**
 * Computes weekly completion for a habit in a given ISO week ("YYYY-Www") or date string.
 * Returns { done, expected, ratio } where ratio is clamped 0..1.
 */
export function weekCompletion(
  habit: Pick<HabitLike, "cadence" | "target">,
  checkins: CheckinLike[],
  weekOrDate: string
): { done: number; expected: number; ratio: number } {
  const monday = weekOrDate.includes("-W")
    ? isoWeekToMonday(weekOrDate)
    : getWeekBounds(weekOrDate).monday;
  const { days } = getWeekBounds(monday);
  const daySet = new Set(days);

  let done = 0;
  for (const c of checkins) {
    if (daySet.has(c.date) && isCheckinSatisfied(habit, c)) {
      done += 1;
    }
  }

  let expected = 7;
  if (habit.cadence.type === "daily") {
    expected = 7;
  } else if (habit.cadence.type === "weekly-count") {
    expected = Math.max(1, habit.cadence.times ?? 1);
  } else if (habit.cadence.type === "weekdays") {
    expected = Math.max(1, (habit.cadence.days ?? []).length);
  }

  const ratio = Math.min(1, done / expected);
  return { done, expected, ratio };
}

/**
 * Computes progress (0–100) for a single goal:
 * `manualProgress` if set (not null/undefined),
 * else `doneSteps / totalSteps * 100` if steps > 0,
 * else 100 if status === "done", 0 otherwise.
 */
export function goalProgress(goal: Pick<GoalLike, "steps" | "status" | "manualProgress">): number {
  if (
    typeof goal.manualProgress === "number" &&
    !Number.isNaN(goal.manualProgress)
  ) {
    return Math.min(100, Math.max(0, Math.round(goal.manualProgress)));
  }
  if (goal.steps && goal.steps.length > 0) {
    const doneCount = goal.steps.filter((s) => s.done).length;
    return Math.round((doneCount / goal.steps.length) * 100);
  }
  if (goal.status === "done") return 100;
  return 0;
}

/**
 * Computes pillar progress (0–100) as the mean of active goals' progress
 * and active habits' current week completion percentage.
 */
export function pillarProgress(
  goals: GoalLike[],
  habits: HabitLike[],
  checkins: CheckinLike[],
  currentWeek: string
): number {
  const activeGoals = goals.filter((g) => !g.archived);
  const activeHabits = habits.filter((h) => !h.archived);

  const scores: number[] = [];

  for (const g of activeGoals) {
    scores.push(goalProgress(g));
  }

  for (const h of activeHabits) {
    const hCheckins = checkins.filter((c) => c.habitId === h._id);
    const { ratio } = weekCompletion(h, hCheckins, currentWeek);
    scores.push(Math.round(ratio * 100));
  }

  if (scores.length === 0) return 0;
  const sum = scores.reduce((acc, v) => acc + v, 0);
  return Math.round(sum / scores.length);
}

/**
 * Computes season progress: time elapsed % vs weighted pillar progress %.
 */
export function seasonProgress(params: {
  startDate: string;
  endDate: string;
  today: string;
  pillars: Array<{ weight: number; progress: number; archived?: boolean }>;
}): { elapsedPercent: number; progressPercent: number; dayIndex: number; totalDays: number } {
  const { dayIndex, totalDays, elapsedPercent } = getSeasonDayStats(
    params.startDate,
    params.endDate,
    params.today
  );

  const activePillars = params.pillars.filter((p) => !p.archived);
  if (activePillars.length === 0) {
    return { elapsedPercent, progressPercent: 0, dayIndex, totalDays };
  }

  let weightedSum = 0;
  let totalWeight = 0;
  for (const p of activePillars) {
    const w = Math.max(1, p.weight || 1);
    weightedSum += p.progress * w;
    totalWeight += w;
  }

  const progressPercent =
    totalWeight > 0 ? Math.round(weightedSum / totalWeight) : 0;

  return { elapsedPercent, progressPercent, dayIndex, totalDays };
}

/**
 * Deterministic hash of a string (e.g., date "YYYY-MM-DD") for daily quote/rule rotation.
 */
export function deterministicHash(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash >>> 0);
}

export function selectDailyQuote<T extends { _id: string; active?: boolean }>(
  quotes: T[],
  dateStr: string,
  mode: "daily-rotate" | "random" | "pinned" = "daily-rotate",
  pinnedQuoteId?: string | null
): T | null {
  const active = quotes.filter((q) => q.active !== false);
  if (active.length === 0) return null;

  if (mode === "pinned" && pinnedQuoteId) {
    const pinned = active.find((q) => String(q._id) === String(pinnedQuoteId));
    if (pinned) return pinned;
  }

  const index = deterministicHash(dateStr) % active.length;
  return active[index];
}

