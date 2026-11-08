import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  addDays,
  getSeasonDayStats,
  getWeekBounds,
  isoWeekToMonday,
  toISOWeekString,
  toLocalDateString,
} from "../dates";
import {
  currentStreak,
  goalProgress,
  isHabitAtRisk,
  pillarProgress,
  seasonProgress,
  selectDailyQuote,
  weekCompletion,
} from "../streaks";

describe("dates.ts", () => {
  it("formats local date strings in Africa/Accra", () => {
    const dt = new Date("2026-11-07T23:30:00Z");
    assert.equal(toLocalDateString(dt, "Africa/Accra"), "2026-11-07");
  });

  it("computes Monday -> Sunday week bounds", () => {
    // 2026-11-07 is a Saturday
    const bounds = getWeekBounds("2026-11-07");
    assert.equal(bounds.monday, "2026-11-02");
    assert.equal(bounds.sunday, "2026-11-08");
    assert.equal(bounds.days.length, 7);
  });

  it("converts between date string and ISO week string", () => {
    const week = toISOWeekString("2026-11-07");
    assert.equal(week, "2026-W45");
    assert.equal(isoWeekToMonday("2026-W45"), "2026-11-02");
  });

  it("computes season day stats accurately (Day 130 of 184 on 2026-11-07)", () => {
    const stats = getSeasonDayStats("2026-07-01", "2026-12-31", "2026-11-07");
    assert.equal(stats.dayIndex, 130);
    assert.equal(stats.totalDays, 184);
    assert.equal(stats.elapsedPercent, 71);
  });

  it("adds and subtracts days across month boundaries", () => {
    assert.equal(addDays("2026-11-01", -1), "2026-10-31");
    assert.equal(addDays("2026-10-31", 1), "2026-11-01");
  });
});

describe("streaks.ts", () => {
  it("calculates consecutive daily streaks ending today or yesterday", () => {
    const habit = { cadence: { type: "daily" as const }, target: null };
    const checkins = [
      { date: "2026-11-05", done: true },
      { date: "2026-11-06", done: true },
    ];
    // Today (Nov 7) not yet ticked -> streak from yesterday is still 2
    assert.equal(currentStreak(habit, checkins, "2026-11-07"), 2);

    // Tick today -> streak becomes 3
    checkins.push({ date: "2026-11-07", done: true });
    assert.equal(currentStreak(habit, checkins, "2026-11-07"), 3);
  });

  it("flags habit at risk when yesterday was missed and today is not done", () => {
    const habit = { cadence: { type: "daily" as const }, target: null };
    assert.equal(
      isHabitAtRisk(habit, [{ date: "2026-11-05", done: true }], "2026-11-07"),
      true
    );
    assert.equal(
      isHabitAtRisk(habit, [{ date: "2026-11-06", done: true }], "2026-11-07"),
      false
    );
  });

  it("computes weekly completion for value habits and weekly-count habits", () => {
    const habit = {
      cadence: { type: "weekly-count" as const, times: 4 },
      target: null,
    };
    const checkins = [
      { date: "2026-11-02", done: true },
      { date: "2026-11-04", done: true },
      { date: "2026-11-06", done: true },
    ];
    const comp = weekCompletion(habit, checkins, "2026-W45");
    assert.equal(comp.done, 3);
    assert.equal(comp.expected, 4);
    assert.equal(comp.ratio, 0.75);
  });

  it("computes goal, pillar, and season progress", () => {
    const g1 = {
      _id: "g1",
      pillarId: "p1",
      title: "Linux",
      steps: [
        { id: "1", title: "Shell", done: true },
        { id: "2", title: "SSH", done: false },
      ],
      status: "in-progress" as const,
      manualProgress: null,
    };
    assert.equal(goalProgress(g1), 50);

    const pProg = pillarProgress([g1], [], [], "2026-W45");
    assert.equal(pProg, 50);

    const sProg = seasonProgress({
      startDate: "2026-07-01",
      endDate: "2026-12-31",
      today: "2026-11-07",
      pillars: [
        { weight: 10, progress: 60 },
        { weight: 10, progress: 20 },
      ],
    });
    assert.equal(sProg.elapsedPercent, 71);
    assert.equal(sProg.progressPercent, 40);
  });

  it("deterministically rotates daily quotes", () => {
    const quotes = [
      { _id: "1", text: "A", active: true },
      { _id: "2", text: "B", active: true },
      { _id: "3", text: "C", active: true },
    ];
    const q1 = selectDailyQuote(quotes, "2026-11-07", "daily-rotate");
    const q2 = selectDailyQuote(quotes, "2026-11-07", "daily-rotate");
    assert.deepEqual(q1, q2);
  });
});

