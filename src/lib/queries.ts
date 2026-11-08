import { connectDB } from "./db";
import { runSeed } from "./seed";
import {
  Checkin,
  Goal,
  Habit,
  Note,
  Pillar,
  Quote,
  Rule,
  ScorecardEntry,
  ScorecardTarget,
  Season,
  Settings,
} from "../models";
import {
  addDays,
  getPastISOWeeks,
  getWeekBounds,
  isoWeekToMonday,
  toISOWeekString,
  toLocalDateString,
} from "./dates";
import {
  CheckinLike,
  currentStreak,
  deterministicHash,
  GoalLike,
  goalProgress,
  HabitLike,
  isCheckinSatisfied,
  isHabitAtRisk,
  isHabitScheduledOnDate,
  pillarProgress,
  seasonProgress,
  selectDailyQuote,
  weekCompletion,
} from "./streaks";

export interface SerializedSettings {
  _id: string;
  appName: string;
  mission: string;
  filterQuestion: string;
  laterItems: string[];
  reviewPrompts: string[];
  timezone: string;
  weekStartsOn: number;
  reviewDay: number;
  theme: {
    mode: "light" | "dark" | "system";
    radiusScale: "soft" | "round" | "pill";
    textWeight: "ultralight" | "thin" | "light";
    accent: string | null;
  };
  motivation: {
    mode: "daily-rotate" | "random" | "pinned";
    pinnedQuoteId: string | null;
    showOnToday: boolean;
  };
  privacy: {
    hidePrivateOnDashboard: boolean;
  };
}

export async function getSettingsAndSeason() {
  await connectDB();
  let settingsDoc = await Settings.findOne({}).lean();
  let seasonDoc = await Season.findOne({ active: true }).lean();

  if (!settingsDoc || !seasonDoc) {
    await runSeed({ force: false });
    settingsDoc = await Settings.findOne({}).lean();
    seasonDoc = await Season.findOne({ active: true }).lean();
  }

  const settings: SerializedSettings = {
    _id: String(settingsDoc?._id ?? ""),
    appName: settingsDoc?.appName ?? "Foundation",
    mission: settingsDoc?.mission ?? "",
    filterQuestion: settingsDoc?.filterQuestion ?? "",
    laterItems: settingsDoc?.laterItems ?? [],
    reviewPrompts: settingsDoc?.reviewPrompts ?? [
      "What moved forward this week?",
      "What slipped, and why?",
      "One change for next week.",
      "One thing I explained simply.",
    ],
    timezone: settingsDoc?.timezone ?? process.env.APP_TIMEZONE ?? "Africa/Accra",
    weekStartsOn: settingsDoc?.weekStartsOn ?? 1,
    reviewDay: settingsDoc?.reviewDay ?? 0,
    theme: {
      mode: settingsDoc?.theme?.mode ?? "system",
      radiusScale: settingsDoc?.theme?.radiusScale ?? "round",
      textWeight: settingsDoc?.theme?.textWeight ?? "ultralight",
      accent: settingsDoc?.theme?.accent ?? null,
    },
    motivation: {
      mode: settingsDoc?.motivation?.mode ?? "daily-rotate",
      pinnedQuoteId: settingsDoc?.motivation?.pinnedQuoteId
        ? String(settingsDoc.motivation.pinnedQuoteId)
        : null,
      showOnToday: settingsDoc?.motivation?.showOnToday ?? true,
    },
    privacy: {
      hidePrivateOnDashboard:
        settingsDoc?.privacy?.hidePrivateOnDashboard ?? true,
    },
  };

  const season = {
    _id: String(seasonDoc?._id ?? ""),
    name: seasonDoc?.name ?? "The Foundation Season",
    startDate: seasonDoc?.startDate ?? "2026-07-01",
    endDate: seasonDoc?.endDate ?? "2026-12-31",
    mission: seasonDoc?.mission ?? settings.mission,
    filter: seasonDoc?.filter ?? settings.filterQuestion,
  };

  return { settings, season };
}

export async function getTodayPageData(requestedDate?: string) {
  const { settings, season } = await getSettingsAndSeason();
  const today = requestedDate || toLocalDateString(new Date(), settings.timezone);
  const currentWeek = toISOWeekString(today);

  const [pillarsRaw, habitsRaw, goalsRaw, quotesRaw, checkinsRaw, todayNotesRaw] =
    await Promise.all([
      Pillar.find({ archived: false }).sort({ order: 1 }).lean(),
      Habit.find({ archived: false }).sort({ order: 1 }).lean(),
      Goal.find({ archived: false }).sort({ order: 1 }).lean(),
      Quote.find({ active: true }).lean(),
      Checkin.find({
        date: { $gte: addDays(today, -120), $lte: today },
      }).lean(),
      Note.find({ targetType: "day", date: today })
        .sort({ createdAt: -1 })
        .lean(),
    ]);

  const pillarById = new Map(
    pillarsRaw.map((p) => [String(p._id), p])
  );

  const checkins: CheckinLike[] = checkinsRaw.map((c) => ({
    habitId: c.habitId ? String(c.habitId) : undefined,
    goalId: c.goalId ? String(c.goalId) : undefined,
    stepId: c.stepId,
    date: c.date,
    value: c.value,
    done: c.done,
  }));

  const habits = habitsRaw
    .filter((h) => isHabitScheduledOnDate(h, today))
    .map((h) => {
      const id = String(h._id);
      const pillar = pillarById.get(String(h.pillarId));
      const hCheckins = checkins.filter((c) => c.habitId === id);
      const todayCheckin = hCheckins.find((c) => c.date === today);
      const habitLike: HabitLike = {
        _id: id,
        pillarId: String(h.pillarId),
        title: h.title,
        cadence: h.cadence as HabitLike["cadence"],
        target: h.target ?? null,
        isPrivate: Boolean(h.isPrivate || pillar?.isPrivate),
      };
      const done = isCheckinSatisfied(habitLike, todayCheckin);
      const streak = currentStreak(habitLike, hCheckins, today);
      const atRisk = isHabitAtRisk(habitLike, hCheckins, today);
      const weekly = weekCompletion(habitLike, hCheckins, currentWeek);

      return {
        _id: id,
        pillarId: String(h.pillarId),
        pillarName: pillar?.name ?? "",
        pillarIcon: pillar?.icon ?? "pulse",
        title: h.title,
        cadence: h.cadence,
        target: h.target ?? null,
        isPrivate: Boolean(h.isPrivate || pillar?.isPrivate),
        done,
        value: todayCheckin?.value ?? 0,
        streak,
        atRisk,
        weeklyDone: weekly.done,
        weeklyExpected: weekly.expected,
      };
    });

  // Goal steps due or next up (max 3 active incomplete steps across in-progress goals)
  const dueSteps: Array<{
    goalId: string;
    goalTitle: string;
    pillarName: string;
    pillarIcon: string;
    stepId: string;
    stepTitle: string;
    done: boolean;
    isPrivate: boolean;
  }> = [];

  for (const g of goalsRaw) {
    if (g.status === "done" || g.status === "paused") continue;
    const pillar = pillarById.get(String(g.pillarId));
    const nextStep = g.steps.find((s) => !s.done);
    if (nextStep) {
      dueSteps.push({
        goalId: String(g._id),
        goalTitle: g.title,
        pillarName: pillar?.name ?? "",
        pillarIcon: pillar?.icon ?? "arcs",
        stepId: nextStep.id,
        stepTitle: nextStep.title,
        done: nextStep.done,
        isPrivate: Boolean(g.isPrivate || pillar?.isPrivate),
      });
    }
    if (dueSteps.length >= 3) break;
  }

  const quote = selectDailyQuote(
    quotesRaw.map((q) => ({
      _id: String(q._id),
      text: q.text,
      source: q.source,
      active: q.active,
    })),
    today,
    settings.motivation.mode,
    settings.motivation.pinnedQuoteId
  );

  const dayNotes = todayNotesRaw.map((n) => ({
    _id: String(n._id),
    body: n.body,
    mood: n.mood,
    createdAt: n.createdAt.toISOString(),
  }));

  return {
    settings,
    season,
    today,
    quote: settings.motivation.showOnToday ? quote : null,
    habits,
    dueSteps,
    dayNotes,
  };
}

export async function getSeasonPageData() {
  const { settings, season } = await getSettingsAndSeason();
  const today = toLocalDateString(new Date(), settings.timezone);
  const currentWeek = toISOWeekString(today);
  const { monday, sunday } = getWeekBounds(today);

  const [pillarsRaw, goalsRaw, habitsRaw, checkinsRaw, rulesRaw] =
    await Promise.all([
      Pillar.find({ archived: false }).sort({ order: 1 }).lean(),
      Goal.find({ archived: false }).sort({ order: 1 }).lean(),
      Habit.find({ archived: false }).sort({ order: 1 }).lean(),
      Checkin.find({ date: { $gte: monday, $lte: sunday } }).lean(),
      Rule.find({}).sort({ order: 1 }).lean(),
    ]);

  const checkins: CheckinLike[] = checkinsRaw.map((c) => ({
    habitId: c.habitId ? String(c.habitId) : undefined,
    date: c.date,
    value: c.value,
    done: c.done,
  }));

  const pillars = pillarsRaw.map((p) => {
    const pid = String(p._id);
    const pGoals: GoalLike[] = goalsRaw
      .filter((g) => String(g.pillarId) === pid)
      .map((g) => ({
        _id: String(g._id),
        pillarId: pid,
        title: g.title,
        steps: g.steps,
        status: g.status,
        manualProgress: g.manualProgress,
        archived: g.archived,
      }));

    const pHabits: HabitLike[] = habitsRaw
      .filter((h) => String(h.pillarId) === pid)
      .map((h) => ({
        _id: String(h._id),
        pillarId: pid,
        title: h.title,
        cadence: h.cadence as HabitLike["cadence"],
        target: h.target ?? null,
        archived: h.archived,
      }));

    const progress = pillarProgress(pGoals, pHabits, checkins, currentWeek);

    return {
      _id: pid,
      slug: p.slug,
      name: p.name,
      summary: p.summary,
      icon: p.icon,
      weight: p.weight,
      isPrivate: p.isPrivate,
      progress,
      goalCount: pGoals.length,
      habitCount: pHabits.length,
    };
  });

  const stats = seasonProgress({
    startDate: season.startDate,
    endDate: season.endDate,
    today,
    pillars,
  });

  const rules = rulesRaw.map((r) => ({
    _id: String(r._id),
    text: r.text,
    order: r.order,
  }));

  const activeRule =
    rules.length > 0
      ? rules[deterministicHash(today) % rules.length]
      : null;

  return {
    settings,
    season,
    today,
    stats,
    pillars,
    rules,
    activeRule,
  };
}

export async function getPillarPageData(slug: string) {
  const { settings, season } = await getSettingsAndSeason();
  const today = toLocalDateString(new Date(), settings.timezone);
  const currentWeek = toISOWeekString(today);

  const pillarDoc = await Pillar.findOne({ slug }).lean();
  if (!pillarDoc) return null;

  const pid = String(pillarDoc._id);
  const [goalsRaw, habitsRaw, checkinsRaw, notesRaw] = await Promise.all([
    Goal.find({ pillarId: pillarDoc._id, archived: false })
      .sort({ order: 1 })
      .lean(),
    Habit.find({ pillarId: pillarDoc._id, archived: false })
      .sort({ order: 1 })
      .lean(),
    Checkin.find({
      date: { $gte: addDays(today, -60), $lte: today },
    }).lean(),
    Note.find({ targetType: "pillar", targetId: pillarDoc._id })
      .sort({ createdAt: -1 })
      .lean(),
  ]);

  const checkins: CheckinLike[] = checkinsRaw.map((c) => ({
    habitId: c.habitId ? String(c.habitId) : undefined,
    date: c.date,
    value: c.value,
    done: c.done,
  }));

  const goals = goalsRaw.map((g) => {
    const gl: GoalLike = {
      _id: String(g._id),
      pillarId: pid,
      title: g.title,
      steps: g.steps,
      status: g.status,
      manualProgress: g.manualProgress,
    };
    const doneSteps = g.steps.filter((s) => s.done).length;
    return {
      _id: String(g._id),
      title: g.title,
      description: g.description,
      kind: g.kind,
      status: g.status,
      targetDate: g.targetDate ?? "",
      isPrivate: g.isPrivate,
      doneSteps,
      totalSteps: g.steps.length,
      progress: goalProgress(gl),
    };
  });

  const habits = habitsRaw.map((h) => {
    const hid = String(h._id);
    const hCheckins = checkins.filter((c) => c.habitId === hid);
    const hl: HabitLike = {
      _id: hid,
      pillarId: pid,
      title: h.title,
      cadence: h.cadence as HabitLike["cadence"],
      target: h.target ?? null,
    };
    const streak = currentStreak(hl, hCheckins, today);
    const weekly = weekCompletion(hl, hCheckins, currentWeek);
    const todayCheckin = hCheckins.find((c) => c.date === today);
    return {
      _id: hid,
      title: h.title,
      cadence: h.cadence,
      target: h.target ?? null,
      isPrivate: h.isPrivate,
      streak,
      weeklyDone: weekly.done,
      weeklyExpected: weekly.expected,
      doneToday: isCheckinSatisfied(hl, todayCheckin),
      valueToday: todayCheckin?.value ?? 0,
    };
  });

  const overallProgress = pillarProgress(
    goals.map((g) => ({
      _id: g._id,
      pillarId: pid,
      title: g.title,
      steps: [],
      status: g.status,
      manualProgress: g.progress,
    })),
    habits.map((h) => ({
      _id: h._id,
      pillarId: pid,
      title: h.title,
      cadence: h.cadence as HabitLike["cadence"],
      target: h.target,
    })),
    checkins,
    currentWeek
  );

  return {
    settings,
    season,
    today,
    pillar: {
      _id: pid,
      slug: pillarDoc.slug,
      name: pillarDoc.name,
      summary: pillarDoc.summary,
      icon: pillarDoc.icon,
      weight: pillarDoc.weight,
      isPrivate: pillarDoc.isPrivate,
      progress: overallProgress,
    },
    goals,
    habits,
    notes: notesRaw.map((n) => ({
      _id: String(n._id),
      body: n.body,
      mood: n.mood,
      date: n.date ?? toLocalDateString(n.createdAt, settings.timezone),
      createdAt: n.createdAt.toISOString(),
    })),
  };
}

export async function getGoalPageData(id: string) {
  const { settings } = await getSettingsAndSeason();
  const goalDoc = await Goal.findById(id).lean();
  if (!goalDoc) return null;

  const [pillarDoc, notesRaw] = await Promise.all([
    Pillar.findById(goalDoc.pillarId).lean(),
    Note.find({ targetType: "goal", targetId: goalDoc._id })
      .sort({ createdAt: -1 })
      .lean(),
  ]);

  const progress = goalProgress({
    steps: goalDoc.steps,
    status: goalDoc.status,
    manualProgress: goalDoc.manualProgress,
  });

  return {
    settings,
    pillar: pillarDoc
      ? {
          _id: String(pillarDoc._id),
          slug: pillarDoc.slug,
          name: pillarDoc.name,
          icon: pillarDoc.icon,
        }
      : null,
    goal: {
      _id: String(goalDoc._id),
      pillarId: String(goalDoc.pillarId),
      title: goalDoc.title,
      description: goalDoc.description,
      kind: goalDoc.kind,
      status: goalDoc.status,
      targetDate: goalDoc.targetDate ?? "",
      manualProgress: goalDoc.manualProgress ?? null,
      isPrivate: goalDoc.isPrivate,
      progress,
      steps: goalDoc.steps.map((s) => ({
        id: s.id,
        title: s.title,
        done: s.done,
        doneAt: s.doneAt ? s.doneAt.toISOString() : null,
      })),
    },
    comments: notesRaw.map((n) => ({
      _id: String(n._id),
      body: n.body,
      mood: n.mood,
      date: n.date ?? toLocalDateString(n.createdAt, settings.timezone),
      createdAt: n.createdAt.toISOString(),
    })),
  };
}

export async function getWeekPageData(requestedWeek?: string) {
  const { settings, season } = await getSettingsAndSeason();
  const today = toLocalDateString(new Date(), settings.timezone);
  const currentISOWeek = toISOWeekString(today);
  const activeWeek = requestedWeek || currentISOWeek;
  const past12Weeks = getPastISOWeeks(currentISOWeek, 12);

  const monday = isoWeekToMonday(activeWeek);
  const { sunday } = getWeekBounds(monday);

  const [targetsRaw, entriesRaw, allPastEntriesRaw, weekCheckinsRaw, weekNotesRaw, rulesRaw] =
    await Promise.all([
      ScorecardTarget.find({}).sort({ order: 1 }).lean(),
      ScorecardEntry.find({ week: activeWeek }).lean(),
      ScorecardEntry.find({ week: { $in: past12Weeks } }).lean(),
      Checkin.find({ date: { $gte: monday, $lte: sunday } }).lean(),
      Note.find({ targetType: "week", week: activeWeek })
        .sort({ createdAt: -1 })
        .lean(),
      Rule.find({}).sort({ order: 1 }).lean(),
    ]);

  const entryByTarget = new Map(
    entriesRaw.map((e) => [String(e.targetId), e])
  );

  const targets = targetsRaw.map((t) => {
    const tid = String(t._id);
    const entry = entryByTarget.get(tid);

    // If linkedHabitId exists and no manual entry yet, derive initial value from habit checkins in this week
    let derivedValue: number | boolean | string =
      t.kind === "boolean" ? false : t.kind === "text" ? "" : 0;

    if (entry !== undefined) {
      derivedValue = entry.value;
    } else if (t.linkedHabitId) {
      const hid = String(t.linkedHabitId);
      const hCheckins = weekCheckinsRaw.filter(
        (c) => String(c.habitId) === hid && c.done
      );
      if (t.kind === "hours") {
        derivedValue = hCheckins.reduce((sum, c) => sum + (c.value ?? 0), 0);
      } else if (t.kind === "count") {
        derivedValue = hCheckins.length;
      } else if (t.kind === "boolean") {
        derivedValue = hCheckins.length >= 7;
      }
    }

    let met = false;
    if (entry !== undefined) {
      met = entry.met;
    } else if (t.kind === "boolean") {
      met = Boolean(derivedValue);
    } else if (t.kind === "count" || t.kind === "hours") {
      met = Number(derivedValue) >= (t.min ?? 1);
    } else if (t.kind === "text") {
      met = String(derivedValue).trim().length > 0;
    }

    return {
      _id: tid,
      label: t.label,
      unit: t.unit ?? "",
      min: t.min,
      max: t.max,
      kind: t.kind,
      isPrivate: t.isPrivate,
      value: derivedValue,
      met,
    };
  });

  const totalTargets = Math.max(1, targetsRaw.length);
  const weekHistory = past12Weeks.map((wk) => {
    const wkEntries = allPastEntriesRaw.filter((e) => e.week === wk);
    const metCount = wkEntries.filter((e) => e.met).length;
    const mostMet = metCount >= Math.ceil(totalTargets * 0.5) && metCount > 0;
    return {
      week: wk,
      metCount,
      totalTargets,
      mostMet,
      isCurrent: wk === activeWeek,
    };
  });

  const activeRule =
    rulesRaw.length > 0
      ? rulesRaw[deterministicHash(activeWeek) % rulesRaw.length].text
      : null;

  return {
    settings,
    season,
    today,
    activeWeek,
    currentISOWeek,
    targets,
    weekHistory,
    reviews: weekNotesRaw.map((n) => ({
      _id: String(n._id),
      body: n.body,
      mood: n.mood,
      createdAt: n.createdAt.toISOString(),
    })),
    activeRule,
  };
}

export async function getJournalPageData() {
  const { settings } = await getSettingsAndSeason();
  const [notesRaw, pillarsRaw, goalsRaw, habitsRaw] = await Promise.all([
    Note.find({}).sort({ date: -1, createdAt: -1 }).lean(),
    Pillar.find({}).sort({ order: 1 }).lean(),
    Goal.find({}).lean(),
    Habit.find({}).lean(),
  ]);

  const pillarById = new Map(pillarsRaw.map((p) => [String(p._id), p]));
  const goalById = new Map(goalsRaw.map((g) => [String(g._id), g]));
  const habitById = new Map(habitsRaw.map((h) => [String(h._id), h]));

  const notes = notesRaw.map((n) => {
    let parentLabel = "Daily note";
    let parentHref = "/";
    let pillarSlug = "";
    let pillarName = "";

    const tid = n.targetId ? String(n.targetId) : "";

    if (n.targetType === "goal" && tid) {
      const g = goalById.get(tid);
      parentLabel = g ? g.title : "Goal";
      parentHref = g ? `/goal/${tid}` : "/season";
      const p = g ? pillarById.get(String(g.pillarId)) : undefined;
      if (p) {
        pillarSlug = p.slug;
        pillarName = p.name;
      }
    } else if (n.targetType === "habit" && tid) {
      const h = habitById.get(tid);
      parentLabel = h ? h.title : "Habit";
      const p = h ? pillarById.get(String(h.pillarId)) : undefined;
      if (p) {
        pillarSlug = p.slug;
        pillarName = p.name;
        parentHref = `/pillar/${p.slug}`;
      }
    } else if (n.targetType === "pillar" && tid) {
      const p = pillarById.get(tid);
      if (p) {
        parentLabel = p.name;
        pillarSlug = p.slug;
        pillarName = p.name;
        parentHref = `/pillar/${p.slug}`;
      }
    } else if (n.targetType === "week") {
      parentLabel = n.week ? `Sunday review · ${n.week}` : "Weekly review";
      parentHref = n.week ? `/week?w=${n.week}` : "/week";
    } else if (n.targetType === "day") {
      parentLabel = "Today reflection";
      parentHref = "/";
    }

    const effectiveDate =
      n.date || toLocalDateString(n.createdAt, settings.timezone);

    return {
      _id: String(n._id),
      targetType: n.targetType,
      targetId: tid,
      date: effectiveDate,
      week: n.week ?? "",
      body: n.body,
      mood: n.mood,
      parentLabel,
      parentHref,
      pillarSlug,
      pillarName,
      createdAt: n.createdAt.toISOString(),
    };
  });

  const pillars = pillarsRaw
    .filter((p) => !p.archived)
    .map((p) => ({
      _id: String(p._id),
      slug: p.slug,
      name: p.name,
    }));

  return {
    settings,
    notes,
    pillars,
  };
}

export async function getSettingsPageData() {
  const { settings, season } = await getSettingsAndSeason();
  const [pillarsRaw, goalsRaw, habitsRaw, targetsRaw, rulesRaw, quotesRaw] =
    await Promise.all([
      Pillar.find({}).sort({ order: 1 }).lean(),
      Goal.find({}).sort({ order: 1 }).lean(),
      Habit.find({}).sort({ order: 1 }).lean(),
      ScorecardTarget.find({}).sort({ order: 1 }).lean(),
      Rule.find({}).sort({ order: 1 }).lean(),
      Quote.find({}).sort({ createdAt: 1 }).lean(),
    ]);

  return {
    settings,
    season,
    pillars: pillarsRaw.map((p) => ({
      _id: String(p._id),
      slug: p.slug,
      name: p.name,
      summary: p.summary,
      icon: p.icon,
      order: p.order,
      weight: p.weight,
      isPrivate: p.isPrivate,
      archived: p.archived,
    })),
    goals: goalsRaw.map((g) => ({
      _id: String(g._id),
      pillarId: String(g.pillarId),
      title: g.title,
      description: g.description,
      kind: g.kind,
      steps: g.steps.map((s) => ({
        id: s.id,
        title: s.title,
        done: s.done,
      })),
      targetDate: g.targetDate ?? "",
      status: g.status,
      manualProgress: g.manualProgress ?? null,
      isPrivate: g.isPrivate,
      order: g.order,
      archived: g.archived,
    })),
    habits: habitsRaw.map((h) => ({
      _id: String(h._id),
      pillarId: String(h.pillarId),
      title: h.title,
      cadence: h.cadence,
      target: h.target ?? null,
      isPrivate: h.isPrivate,
      order: h.order,
      archived: h.archived,
    })),
    scorecardTargets: targetsRaw.map((t) => ({
      _id: String(t._id),
      label: t.label,
      unit: t.unit ?? "",
      min: t.min,
      max: t.max,
      kind: t.kind,
      isPrivate: t.isPrivate,
      order: t.order,
      linkedHabitId: t.linkedHabitId ? String(t.linkedHabitId) : "",
    })),
    rules: rulesRaw.map((r) => ({
      _id: String(r._id),
      text: r.text,
      order: r.order,
    })),
    quotes: quotesRaw.map((q) => ({
      _id: String(q._id),
      text: q.text,
      source: q.source ?? "",
      tags: q.tags ?? [],
      active: q.active,
    })),
  };
}

