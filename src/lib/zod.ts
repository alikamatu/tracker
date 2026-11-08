import { z } from "zod";

export const dateStringSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD");

export const isoWeekSchema = z
  .string()
  .regex(/^\d{4}-W\d{2}$/, "Week must be YYYY-Www");

export const toggleHabitSchema = z.object({
  habitId: z.string().min(1),
  date: dateStringSchema,
});

export const setHabitValueSchema = z.object({
  habitId: z.string().min(1),
  date: dateStringSchema,
  value: z.number().min(0).max(1000),
});

export const toggleStepSchema = z.object({
  goalId: z.string().min(1),
  stepId: z.string().min(1),
});

export const addNoteSchema = z.object({
  targetType: z.enum(["goal", "habit", "day", "week", "pillar"]),
  targetId: z.string().optional(),
  date: dateStringSchema.optional(),
  week: isoWeekSchema.optional(),
  body: z.string().trim().min(1, "Write a note first").max(2000),
  mood: z
    .union([
      z.literal(1),
      z.literal(2),
      z.literal(3),
      z.literal(4),
      z.literal(5),
    ])
    .optional(),
});

export const editNoteSchema = z.object({
  id: z.string().min(1),
  body: z.string().trim().min(1).max(2000),
  mood: z
    .union([
      z.literal(1),
      z.literal(2),
      z.literal(3),
      z.literal(4),
      z.literal(5),
    ])
    .optional(),
});

export const upsertScorecardEntrySchema = z.object({
  week: isoWeekSchema,
  targetId: z.string().min(1),
  value: z.union([z.number(), z.boolean(), z.string()]),
});

export const pillarInputSchema = z.object({
  id: z.string().optional(),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(60)
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens"),
  name: z.string().trim().min(1).max(80),
  summary: z.string().trim().max(240).default(""),
  icon: z.string().trim().min(1).max(40).default("pulse"),
  weight: z.number().int().min(1).max(10).default(5),
  isPrivate: z.boolean().default(false),
  archived: z.boolean().default(false),
});

export const goalStepSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(200),
  done: z.boolean().default(false),
  doneAt: z.string().optional(),
});

export const goalInputSchema = z.object({
  id: z.string().optional(),
  pillarId: z.string().min(1),
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().max(1000).default(""),
  kind: z.enum(["outcome", "skill", "project"]).default("outcome"),
  steps: z.array(goalStepSchema).default([]),
  targetDate: dateStringSchema.optional().or(z.literal("")),
  status: z
    .enum(["not-started", "in-progress", "done", "paused"])
    .default("not-started"),
  manualProgress: z.number().min(0).max(100).nullable().optional(),
  isPrivate: z.boolean().default(false),
  archived: z.boolean().default(false),
});

export const habitCadenceSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("daily") }),
  z.object({
    type: z.literal("weekly-count"),
    times: z.number().int().min(1).max(7),
  }),
  z.object({
    type: z.literal("weekdays"),
    days: z.array(z.number().int().min(0).max(6)).min(1),
  }),
]);

export const habitInputSchema = z.object({
  id: z.string().optional(),
  pillarId: z.string().min(1),
  title: z.string().trim().min(1).max(120),
  cadence: habitCadenceSchema,
  target: z
    .object({
      unit: z.string().trim().min(1).max(30),
      min: z.number().min(0).optional(),
      max: z.number().min(0).optional(),
    })
    .nullable()
    .optional(),
  isPrivate: z.boolean().default(false),
  archived: z.boolean().default(false),
});

export const scorecardTargetInputSchema = z.object({
  id: z.string().optional(),
  label: z.string().trim().min(1).max(120),
  unit: z.string().trim().max(30).optional(),
  min: z.number().min(0).optional(),
  max: z.number().min(0).optional(),
  kind: z.enum(["count", "hours", "boolean", "text"]),
  isPrivate: z.boolean().default(false),
  linkedHabitId: z.string().optional(),
});

export const ruleInputSchema = z.object({
  id: z.string().optional(),
  text: z.string().trim().min(1).max(280),
});

export const quoteInputSchema = z.object({
  id: z.string().optional(),
  text: z.string().trim().min(1).max(360),
  source: z.string().trim().max(120).optional(),
  tags: z.array(z.string().trim().max(40)).default([]),
  active: z.boolean().default(true),
});

export const settingsUpdateSchema = z.object({
  appName: z.string().trim().min(1).max(60).optional(),
  mission: z.string().trim().max(1000).optional(),
  filterQuestion: z.string().trim().max(300).optional(),
  laterItems: z.array(z.string().trim().max(200)).optional(),
  reviewPrompts: z.array(z.string().trim().min(1).max(200)).optional(),
  timezone: z.string().trim().min(1).max(80).optional(),
  weekStartsOn: z.literal(1).optional(),
  reviewDay: z.literal(0).optional(),
  seasonStartDate: dateStringSchema.optional(),
  seasonEndDate: dateStringSchema.optional(),
  seasonName: z.string().trim().min(1).max(100).optional(),
  theme: z
    .object({
      mode: z.enum(["light", "dark", "system"]).optional(),
      radiusScale: z.enum(["soft", "round", "pill"]).optional(),
      textWeight: z.enum(["ultralight", "thin", "light"]).optional(),
      accent: z.string().nullable().optional(),
    })
    .optional(),
  motivation: z
    .object({
      mode: z.enum(["daily-rotate", "random", "pinned"]).optional(),
      pinnedQuoteId: z.string().nullable().optional(),
      showOnToday: z.boolean().optional(),
    })
    .optional(),
  privacy: z
    .object({
      hidePrivateOnDashboard: z.boolean().optional(),
    })
    .optional(),
});

export const exportBundleSchema = z.object({
  version: z.number().default(1),
  exportedAt: z.string().optional(),
  settings: z.record(z.unknown()).optional(),
  seasons: z.array(z.record(z.unknown())).default([]),
  pillars: z.array(z.record(z.unknown())).default([]),
  goals: z.array(z.record(z.unknown())).default([]),
  habits: z.array(z.record(z.unknown())).default([]),
  checkins: z.array(z.record(z.unknown())).default([]),
  notes: z.array(z.record(z.unknown())).default([]),
  scorecardTargets: z.array(z.record(z.unknown())).default([]),
  scorecardEntries: z.array(z.record(z.unknown())).default([]),
  rules: z.array(z.record(z.unknown())).default([]),
  quotes: z.array(z.record(z.unknown())).default([]),
});

