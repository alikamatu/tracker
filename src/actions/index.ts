"use server";

import { revalidatePath } from "next/cache";
import { Types } from "mongoose";
import { connectDB } from "../lib/db";
import {
  clearSessionCookie,
  createSessionCookie,
  requireAuth,
  verifyPassphrase,
} from "../lib/auth";
import {
  addNoteSchema,
  editNoteSchema,
  exportBundleSchema,
  goalInputSchema,
  habitInputSchema,
  pillarInputSchema,
  quoteInputSchema,
  ruleInputSchema,
  scorecardTargetInputSchema,
  setHabitValueSchema,
  settingsUpdateSchema,
  toggleHabitSchema,
  toggleStepSchema,
  upsertScorecardEntrySchema,
} from "../lib/zod";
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
import { toLocalDateString } from "../lib/dates";
import { runSeed } from "../lib/seed";

export interface ActionResult<T = unknown> {
  ok: boolean;
  error?: string;
  data?: T;
}

function revalidateAll() {
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/season");
  revalidatePath("/week");
  revalidatePath("/journal");
  revalidatePath("/settings");
}

export async function loginAction(passphrase: string): Promise<ActionResult> {
  try {
    const valid = await verifyPassphrase(passphrase);
    if (!valid) {
      return {
        ok: false,
        error: "Passphrase did not match. Check your entry and try again.",
      };
    }
    await createSessionCookie();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not sign in.",
    };
  }
}

export async function logoutAction(): Promise<ActionResult> {
  await clearSessionCookie();
  revalidatePath("/login");
  return { ok: true };
}

export async function toggleHabit(
  habitId: string,
  date: string
): Promise<ActionResult<{ done: boolean; value?: number }>> {
  try {
    await requireAuth();
    const parsed = toggleHabitSchema.parse({ habitId, date });
    await connectDB();

    const habit = await Habit.findById(parsed.habitId).lean();
    if (!habit) {
      return { ok: false, error: "Habit not found." };
    }

    const existing = await Checkin.findOne({
      habitId: new Types.ObjectId(parsed.habitId),
      date: parsed.date,
    });

    let nextDone = true;
    let nextValue: number | undefined = undefined;

    if (existing) {
      nextDone = !existing.done;
      if (habit.target?.min && nextDone && !existing.value) {
        nextValue = habit.target.min;
      } else if (!nextDone) {
        nextValue = 0;
      } else {
        nextValue = existing.value;
      }
      existing.done = nextDone;
      if (nextValue !== undefined) {
        existing.value = nextValue;
      }
      await existing.save();
    } else {
      nextDone = true;
      if (habit.target?.min) {
        nextValue = habit.target.min;
      }
      await Checkin.create({
        ownerId: "me",
        habitId: new Types.ObjectId(parsed.habitId),
        date: parsed.date,
        done: true,
        value: nextValue,
      });
    }

    revalidateAll();
    return { ok: true, data: { done: nextDone, value: nextValue } };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update habit.",
    };
  }
}

export async function setHabitValue(
  habitId: string,
  date: string,
  value: number
): Promise<ActionResult<{ done: boolean; value: number }>> {
  try {
    await requireAuth();
    const parsed = setHabitValueSchema.parse({ habitId, date, value });
    await connectDB();

    const habit = await Habit.findById(parsed.habitId).lean();
    if (!habit) {
      return { ok: false, error: "Habit not found." };
    }

    const minTarget = habit.target?.min ?? 1;
    const done = parsed.value >= minTarget && parsed.value > 0;

    await Checkin.findOneAndUpdate(
      {
        habitId: new Types.ObjectId(parsed.habitId),
        date: parsed.date,
      },
      {
        $set: {
          ownerId: "me",
          value: parsed.value,
          done,
        },
      },
      { upsert: true, new: true }
    );

    revalidateAll();
    return { ok: true, data: { done, value: parsed.value } };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to set habit value.",
    };
  }
}

export async function toggleStep(
  goalId: string,
  stepId: string
): Promise<ActionResult<{ done: boolean }>> {
  try {
    await requireAuth();
    const parsed = toggleStepSchema.parse({ goalId, stepId });
    await connectDB();

    const goal = await Goal.findById(parsed.goalId);
    if (!goal) {
      return { ok: false, error: "Goal not found." };
    }

    const step = goal.steps.find((s) => s.id === parsed.stepId);
    if (!step) {
      return { ok: false, error: "Step not found." };
    }

    step.done = !step.done;
    step.doneAt = step.done ? new Date() : null;

    // Auto-update status if all steps done or in-progress
    const doneSteps = goal.steps.filter((s) => s.done).length;
    if (goal.steps.length > 0) {
      if (doneSteps === goal.steps.length) {
        goal.status = "done";
      } else if (doneSteps > 0 && goal.status === "not-started") {
        goal.status = "in-progress";
      } else if (doneSteps < goal.steps.length && goal.status === "done") {
        goal.status = "in-progress";
      }
    }

    await goal.save();

    const today = toLocalDateString();
    await Checkin.findOneAndUpdate(
      {
        goalId: goal._id,
        stepId: parsed.stepId,
        date: today,
      },
      {
        $set: {
          ownerId: "me",
          done: step.done,
        },
      },
      { upsert: true }
    );

    revalidateAll();
    revalidatePath(`/goal/${parsed.goalId}`);
    return { ok: true, data: { done: step.done } };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to toggle step.",
    };
  }
}

export async function addNote(
  input: unknown
): Promise<ActionResult<{ id: string }>> {
  try {
    await requireAuth();
    const parsed = addNoteSchema.parse(input);
    await connectDB();

    // If it's a day note for a specific date and one already exists today, append or create new
    const note = await Note.create({
      ownerId: "me",
      targetType: parsed.targetType,
      targetId: parsed.targetId
        ? new Types.ObjectId(parsed.targetId)
        : undefined,
      date: parsed.date || toLocalDateString(),
      week: parsed.week,
      body: parsed.body,
      mood: parsed.mood,
    });

    revalidateAll();
    if (parsed.targetType === "goal" && parsed.targetId) {
      revalidatePath(`/goal/${parsed.targetId}`);
    }
    return { ok: true, data: { id: String(note._id) } };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not save note.",
    };
  }
}

export async function editNote(
  id: string,
  body: string,
  mood?: 1 | 2 | 3 | 4 | 5
): Promise<ActionResult> {
  try {
    await requireAuth();
    const parsed = editNoteSchema.parse({ id, body, mood });
    await connectDB();

    const update: Record<string, unknown> = { body: parsed.body };
    if (parsed.mood !== undefined) {
      update.mood = parsed.mood;
    }

    await Note.findByIdAndUpdate(parsed.id, { $set: update });
    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not update note.",
    };
  }
}

export async function deleteNote(id: string): Promise<ActionResult> {
  try {
    await requireAuth();
    if (!id) return { ok: false, error: "Note ID required." };
    await connectDB();
    await Note.findByIdAndDelete(id);
    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not delete note.",
    };
  }
}

export async function upsertScorecardEntry(
  week: string,
  targetId: string,
  value: number | boolean | string
): Promise<ActionResult<{ met: boolean }>> {
  try {
    await requireAuth();
    const parsed = upsertScorecardEntrySchema.parse({ week, targetId, value });
    await connectDB();

    const target = await ScorecardTarget.findById(parsed.targetId).lean();
    if (!target) {
      return { ok: false, error: "Scorecard target not found." };
    }

    let met = false;
    if (target.kind === "boolean") {
      met = Boolean(parsed.value);
    } else if (target.kind === "count" || target.kind === "hours") {
      const numVal = Number(parsed.value) || 0;
      const min = target.min ?? 1;
      met = numVal >= min;
    } else if (target.kind === "text") {
      met = String(parsed.value).trim().length > 0;
    }

    await ScorecardEntry.findOneAndUpdate(
      {
        week: parsed.week,
        targetId: new Types.ObjectId(parsed.targetId),
      },
      {
        $set: {
          ownerId: "me",
          value: parsed.value,
          met,
        },
      },
      { upsert: true, new: true }
    );

    revalidateAll();
    return { ok: true, data: { met } };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error ? err.message : "Could not update scorecard.",
    };
  }
}

/* Pillars CRUD */
export async function createPillar(input: unknown): Promise<ActionResult> {
  try {
    await requireAuth();
    const parsed = pillarInputSchema.parse(input);
    await connectDB();

    const season = await Season.findOne({ active: true }).lean();
    if (!season) return { ok: false, error: "No active season found." };

    const count = await Pillar.countDocuments();
    await Pillar.create({
      ownerId: "me",
      seasonId: season._id,
      slug: parsed.slug,
      name: parsed.name,
      summary: parsed.summary,
      icon: parsed.icon,
      weight: parsed.weight,
      isPrivate: parsed.isPrivate,
      archived: parsed.archived,
      order: count,
    });

    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not create pillar.",
    };
  }
}

export async function updatePillar(input: unknown): Promise<ActionResult> {
  try {
    await requireAuth();
    const parsed = pillarInputSchema.parse(input);
    if (!parsed.id) return { ok: false, error: "Pillar ID required." };
    await connectDB();

    await Pillar.findByIdAndUpdate(parsed.id, {
      $set: {
        slug: parsed.slug,
        name: parsed.name,
        summary: parsed.summary,
        icon: parsed.icon,
        weight: parsed.weight,
        isPrivate: parsed.isPrivate,
        archived: parsed.archived,
      },
    });

    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not update pillar.",
    };
  }
}

export async function reorderPillars(orderedIds: string[]): Promise<ActionResult> {
  try {
    await requireAuth();
    await connectDB();
    await Promise.all(
      orderedIds.map((id, idx) =>
        Pillar.findByIdAndUpdate(id, { $set: { order: idx } })
      )
    );
    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not reorder pillars.",
    };
  }
}

export async function archivePillar(
  id: string,
  archived: boolean = true
): Promise<ActionResult> {
  try {
    await requireAuth();
    await connectDB();
    await Pillar.findByIdAndUpdate(id, { $set: { archived } });
    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not archive pillar.",
    };
  }
}

/* Goals CRUD */
export async function createGoal(input: unknown): Promise<ActionResult> {
  try {
    await requireAuth();
    const parsed = goalInputSchema.parse(input);
    await connectDB();

    const count = await Goal.countDocuments({
      pillarId: new Types.ObjectId(parsed.pillarId),
    });

    await Goal.create({
      ownerId: "me",
      pillarId: new Types.ObjectId(parsed.pillarId),
      title: parsed.title,
      description: parsed.description,
      kind: parsed.kind,
      steps: parsed.steps.map((s) => ({
        id: s.id,
        title: s.title,
        done: s.done,
        doneAt: s.done ? new Date() : null,
      })),
      targetDate: parsed.targetDate || undefined,
      status: parsed.status,
      manualProgress: parsed.manualProgress ?? null,
      isPrivate: parsed.isPrivate,
      archived: parsed.archived,
      order: count,
    });

    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not create goal.",
    };
  }
}

export async function updateGoal(input: unknown): Promise<ActionResult> {
  try {
    await requireAuth();
    const parsed = goalInputSchema.parse(input);
    if (!parsed.id) return { ok: false, error: "Goal ID required." };
    await connectDB();

    await Goal.findByIdAndUpdate(parsed.id, {
      $set: {
        pillarId: new Types.ObjectId(parsed.pillarId),
        title: parsed.title,
        description: parsed.description,
        kind: parsed.kind,
        steps: parsed.steps.map((s) => ({
          id: s.id,
          title: s.title,
          done: s.done,
          doneAt: s.done ? new Date() : null,
        })),
        targetDate: parsed.targetDate || undefined,
        status: parsed.status,
        manualProgress: parsed.manualProgress ?? null,
        isPrivate: parsed.isPrivate,
        archived: parsed.archived,
      },
    });

    revalidateAll();
    revalidatePath(`/goal/${parsed.id}`);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not update goal.",
    };
  }
}

export async function updateGoalStatus(
  goalId: string,
  status: "not-started" | "in-progress" | "done" | "paused"
): Promise<ActionResult> {
  try {
    await requireAuth();
    await connectDB();
    await Goal.findByIdAndUpdate(goalId, { $set: { status } });
    revalidateAll();
    revalidatePath(`/goal/${goalId}`);
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not update status.",
    };
  }
}

export async function reorderGoals(orderedIds: string[]): Promise<ActionResult> {
  try {
    await requireAuth();
    await connectDB();
    await Promise.all(
      orderedIds.map((id, idx) =>
        Goal.findByIdAndUpdate(id, { $set: { order: idx } })
      )
    );
    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not reorder goals.",
    };
  }
}

export async function archiveGoal(
  id: string,
  archived: boolean = true
): Promise<ActionResult> {
  try {
    await requireAuth();
    await connectDB();
    await Goal.findByIdAndUpdate(id, { $set: { archived } });
    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not archive goal.",
    };
  }
}

/* Habits CRUD */
export async function createHabit(input: unknown): Promise<ActionResult> {
  try {
    await requireAuth();
    const parsed = habitInputSchema.parse(input);
    await connectDB();

    const count = await Habit.countDocuments();
    await Habit.create({
      ownerId: "me",
      pillarId: new Types.ObjectId(parsed.pillarId),
      title: parsed.title,
      cadence: parsed.cadence,
      target: parsed.target ?? null,
      isPrivate: parsed.isPrivate,
      archived: parsed.archived,
      order: count,
    });

    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not create habit.",
    };
  }
}

export async function updateHabit(input: unknown): Promise<ActionResult> {
  try {
    await requireAuth();
    const parsed = habitInputSchema.parse(input);
    if (!parsed.id) return { ok: false, error: "Habit ID required." };
    await connectDB();

    await Habit.findByIdAndUpdate(parsed.id, {
      $set: {
        pillarId: new Types.ObjectId(parsed.pillarId),
        title: parsed.title,
        cadence: parsed.cadence,
        target: parsed.target ?? null,
        isPrivate: parsed.isPrivate,
        archived: parsed.archived,
      },
    });

    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not update habit.",
    };
  }
}

export async function reorderHabits(orderedIds: string[]): Promise<ActionResult> {
  try {
    await requireAuth();
    await connectDB();
    await Promise.all(
      orderedIds.map((id, idx) =>
        Habit.findByIdAndUpdate(id, { $set: { order: idx } })
      )
    );
    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not reorder habits.",
    };
  }
}

export async function archiveHabit(
  id: string,
  archived: boolean = true
): Promise<ActionResult> {
  try {
    await requireAuth();
    await connectDB();
    await Habit.findByIdAndUpdate(id, { $set: { archived } });
    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not archive habit.",
    };
  }
}

/* Scorecard Targets CRUD */
export async function createScorecardTarget(
  input: unknown
): Promise<ActionResult> {
  try {
    await requireAuth();
    const parsed = scorecardTargetInputSchema.parse(input);
    await connectDB();

    const season = await Season.findOne({ active: true }).lean();
    if (!season) return { ok: false, error: "No active season found." };

    const count = await ScorecardTarget.countDocuments();
    await ScorecardTarget.create({
      ownerId: "me",
      seasonId: season._id,
      label: parsed.label,
      unit: parsed.unit,
      min: parsed.min,
      max: parsed.max,
      kind: parsed.kind,
      isPrivate: parsed.isPrivate,
      order: count,
      linkedHabitId: parsed.linkedHabitId
        ? new Types.ObjectId(parsed.linkedHabitId)
        : undefined,
    });

    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not create target.",
    };
  }
}

export async function updateScorecardTarget(
  input: unknown
): Promise<ActionResult> {
  try {
    await requireAuth();
    const parsed = scorecardTargetInputSchema.parse(input);
    if (!parsed.id) return { ok: false, error: "Target ID required." };
    await connectDB();

    await ScorecardTarget.findByIdAndUpdate(parsed.id, {
      $set: {
        label: parsed.label,
        unit: parsed.unit,
        min: parsed.min,
        max: parsed.max,
        kind: parsed.kind,
        isPrivate: parsed.isPrivate,
        linkedHabitId: parsed.linkedHabitId
          ? new Types.ObjectId(parsed.linkedHabitId)
          : undefined,
      },
    });

    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not update target.",
    };
  }
}

export async function deleteScorecardTarget(id: string): Promise<ActionResult> {
  try {
    await requireAuth();
    await connectDB();
    await ScorecardTarget.findByIdAndDelete(id);
    await ScorecardEntry.deleteMany({ targetId: new Types.ObjectId(id) });
    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not delete target.",
    };
  }
}

export async function reorderScorecardTargets(
  orderedIds: string[]
): Promise<ActionResult> {
  try {
    await requireAuth();
    await connectDB();
    await Promise.all(
      orderedIds.map((id, idx) =>
        ScorecardTarget.findByIdAndUpdate(id, { $set: { order: idx } })
      )
    );
    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not reorder targets.",
    };
  }
}

/* Rules CRUD */
export async function createRule(input: unknown): Promise<ActionResult> {
  try {
    await requireAuth();
    const parsed = ruleInputSchema.parse(input);
    await connectDB();
    const season = await Season.findOne({ active: true }).lean();
    if (!season) return { ok: false, error: "No active season found." };
    const count = await Rule.countDocuments();
    await Rule.create({
      ownerId: "me",
      seasonId: season._id,
      text: parsed.text,
      order: count,
    });
    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not create rule.",
    };
  }
}

export async function updateRule(input: unknown): Promise<ActionResult> {
  try {
    await requireAuth();
    const parsed = ruleInputSchema.parse(input);
    if (!parsed.id) return { ok: false, error: "Rule ID required." };
    await connectDB();
    await Rule.findByIdAndUpdate(parsed.id, { $set: { text: parsed.text } });
    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not update rule.",
    };
  }
}

export async function deleteRule(id: string): Promise<ActionResult> {
  try {
    await requireAuth();
    await connectDB();
    await Rule.findByIdAndDelete(id);
    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not delete rule.",
    };
  }
}

export async function reorderRules(orderedIds: string[]): Promise<ActionResult> {
  try {
    await requireAuth();
    await connectDB();
    await Promise.all(
      orderedIds.map((id, idx) =>
        Rule.findByIdAndUpdate(id, { $set: { order: idx } })
      )
    );
    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not reorder rules.",
    };
  }
}

/* Quotes CRUD */
export async function createQuote(input: unknown): Promise<ActionResult> {
  try {
    await requireAuth();
    const parsed = quoteInputSchema.parse(input);
    await connectDB();
    await Quote.create({
      ownerId: "me",
      text: parsed.text,
      source: parsed.source || undefined,
      tags: parsed.tags,
      active: parsed.active,
    });
    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not create quote.",
    };
  }
}

export async function updateQuote(input: unknown): Promise<ActionResult> {
  try {
    await requireAuth();
    const parsed = quoteInputSchema.parse(input);
    if (!parsed.id) return { ok: false, error: "Quote ID required." };
    await connectDB();
    await Quote.findByIdAndUpdate(parsed.id, {
      $set: {
        text: parsed.text,
        source: parsed.source || undefined,
        tags: parsed.tags,
        active: parsed.active,
      },
    });
    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not update quote.",
    };
  }
}

export async function deleteQuote(id: string): Promise<ActionResult> {
  try {
    await requireAuth();
    await connectDB();
    await Quote.findByIdAndDelete(id);
    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not delete quote.",
    };
  }
}

/* Settings update */
export async function updateSettings(partial: unknown): Promise<ActionResult> {
  try {
    await requireAuth();
    const parsed = settingsUpdateSchema.parse(partial);
    await connectDB();

    const current = await Settings.findOne({});
    if (!current) {
      return { ok: false, error: "Settings document not found." };
    }

    if (parsed.appName !== undefined) current.appName = parsed.appName;
    if (parsed.mission !== undefined) current.mission = parsed.mission;
    if (parsed.filterQuestion !== undefined)
      current.filterQuestion = parsed.filterQuestion;
    if (parsed.laterItems !== undefined) current.laterItems = parsed.laterItems;
    if (parsed.reviewPrompts !== undefined)
      current.reviewPrompts = parsed.reviewPrompts;
    if (parsed.timezone !== undefined) current.timezone = parsed.timezone;

    if (parsed.theme) {
      if (parsed.theme.mode !== undefined)
        current.theme.mode = parsed.theme.mode;
      if (parsed.theme.radiusScale !== undefined)
        current.theme.radiusScale = parsed.theme.radiusScale;
      if (parsed.theme.textWeight !== undefined)
        current.theme.textWeight = parsed.theme.textWeight;
      if (parsed.theme.accent !== undefined)
        current.theme.accent = parsed.theme.accent;
    }

    if (parsed.motivation) {
      if (parsed.motivation.mode !== undefined)
        current.motivation.mode = parsed.motivation.mode;
      if (parsed.motivation.pinnedQuoteId !== undefined) {
        current.motivation.pinnedQuoteId = parsed.motivation.pinnedQuoteId
          ? new Types.ObjectId(parsed.motivation.pinnedQuoteId)
          : null;
      }
      if (parsed.motivation.showOnToday !== undefined)
        current.motivation.showOnToday = parsed.motivation.showOnToday;
    }

    if (parsed.privacy?.hidePrivateOnDashboard !== undefined) {
      current.privacy.hidePrivateOnDashboard =
        parsed.privacy.hidePrivateOnDashboard;
    }

    await current.save();

    if (
      parsed.seasonName !== undefined ||
      parsed.seasonStartDate !== undefined ||
      parsed.seasonEndDate !== undefined ||
      parsed.mission !== undefined ||
      parsed.filterQuestion !== undefined
    ) {
      const seasonUpdate: Record<string, unknown> = {};
      if (parsed.seasonName !== undefined)
        seasonUpdate.name = parsed.seasonName;
      if (parsed.seasonStartDate !== undefined)
        seasonUpdate.startDate = parsed.seasonStartDate;
      if (parsed.seasonEndDate !== undefined)
        seasonUpdate.endDate = parsed.seasonEndDate;
      if (parsed.mission !== undefined) seasonUpdate.mission = parsed.mission;
      if (parsed.filterQuestion !== undefined)
        seasonUpdate.filter = parsed.filterQuestion;
      await Season.findOneAndUpdate({ active: true }, { $set: seasonUpdate });
    }

    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error ? err.message : "Could not update settings.",
    };
  }
}

export async function exportData(): Promise<ActionResult<Record<string, unknown>>> {
  try {
    await requireAuth();
    await connectDB();

    const [
      settings,
      seasons,
      pillars,
      goals,
      habits,
      checkins,
      notes,
      scorecardTargets,
      scorecardEntries,
      rules,
      quotes,
    ] = await Promise.all([
      Settings.findOne({}).lean(),
      Season.find({}).lean(),
      Pillar.find({}).sort({ order: 1 }).lean(),
      Goal.find({}).sort({ order: 1 }).lean(),
      Habit.find({}).sort({ order: 1 }).lean(),
      Checkin.find({}).sort({ date: -1 }).lean(),
      Note.find({}).sort({ createdAt: -1 }).lean(),
      ScorecardTarget.find({}).sort({ order: 1 }).lean(),
      ScorecardEntry.find({}).lean(),
      Rule.find({}).sort({ order: 1 }).lean(),
      Quote.find({}).lean(),
    ]);

    return {
      ok: true,
      data: JSON.parse(
        JSON.stringify({
          version: 1,
          exportedAt: new Date().toISOString(),
          settings: settings ?? {},
          seasons,
          pillars,
          goals,
          habits,
          checkins,
          notes,
          scorecardTargets,
          scorecardEntries,
          rules,
          quotes,
        })
      ),
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Export failed.",
    };
  }
}

export async function importData(
  rawJson: unknown,
  options: { dryRun?: boolean } = { dryRun: true }
): Promise<
  ActionResult<{
    dryRun: boolean;
    summary: Record<string, number>;
  }>
> {
  try {
    await requireAuth();
    const parsed = exportBundleSchema.parse(rawJson);

    const summary = {
      seasons: parsed.seasons.length,
      pillars: parsed.pillars.length,
      goals: parsed.goals.length,
      habits: parsed.habits.length,
      checkins: parsed.checkins.length,
      notes: parsed.notes.length,
      scorecardTargets: parsed.scorecardTargets.length,
      scorecardEntries: parsed.scorecardEntries.length,
      rules: parsed.rules.length,
      quotes: parsed.quotes.length,
    };

    if (options.dryRun) {
      return { ok: true, data: { dryRun: true, summary } };
    }

    await connectDB();
    await Promise.all([
      Settings.deleteMany({}),
      Season.deleteMany({}),
      Pillar.deleteMany({}),
      Goal.deleteMany({}),
      Habit.deleteMany({}),
      Checkin.deleteMany({}),
      Note.deleteMany({}),
      ScorecardTarget.deleteMany({}),
      ScorecardEntry.deleteMany({}),
      Rule.deleteMany({}),
      Quote.deleteMany({}),
    ]);

    if (parsed.settings && Object.keys(parsed.settings).length > 0) {
      await Settings.create(parsed.settings);
    }
    if (parsed.seasons.length) await Season.insertMany(parsed.seasons);
    if (parsed.pillars.length) await Pillar.insertMany(parsed.pillars);
    if (parsed.goals.length) await Goal.insertMany(parsed.goals);
    if (parsed.habits.length) await Habit.insertMany(parsed.habits);
    if (parsed.checkins.length) await Checkin.insertMany(parsed.checkins);
    if (parsed.notes.length) await Note.insertMany(parsed.notes);
    if (parsed.scorecardTargets.length)
      await ScorecardTarget.insertMany(parsed.scorecardTargets);
    if (parsed.scorecardEntries.length)
      await ScorecardEntry.insertMany(parsed.scorecardEntries);
    if (parsed.rules.length) await Rule.insertMany(parsed.rules);
    if (parsed.quotes.length) await Quote.insertMany(parsed.quotes);

    revalidateAll();
    return { ok: true, data: { dryRun: false, summary } };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Invalid import payload.",
    };
  }
}

export async function resetToSeedData(): Promise<ActionResult> {
  try {
    await requireAuth();
    await connectDB();
    await runSeed({ force: true });
    revalidateAll();
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Could not reset data.",
    };
  }
}

