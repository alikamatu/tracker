import mongoose, { Schema, Model, Types } from "mongoose";

export interface ISettings {
  _id: Types.ObjectId;
  ownerId: string;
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
    pinnedQuoteId?: Types.ObjectId | null;
    showOnToday: boolean;
  };
  privacy: {
    hidePrivateOnDashboard: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface ISeason {
  _id: Types.ObjectId;
  ownerId: string;
  name: string;
  startDate: string;
  endDate: string;
  mission: string;
  filter?: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IPillar {
  _id: Types.ObjectId;
  ownerId: string;
  seasonId: Types.ObjectId;
  slug: string;
  name: string;
  summary: string;
  icon: string;
  order: number;
  weight: number;
  isPrivate: boolean;
  archived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IGoalStep {
  id: string;
  title: string;
  done: boolean;
  doneAt?: Date | null;
}

export interface IGoal {
  _id: Types.ObjectId;
  ownerId: string;
  pillarId: Types.ObjectId;
  title: string;
  description: string;
  kind: "outcome" | "skill" | "project";
  steps: IGoalStep[];
  targetDate?: string;
  status: "not-started" | "in-progress" | "done" | "paused";
  manualProgress?: number | null;
  isPrivate: boolean;
  order: number;
  archived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IHabit {
  _id: Types.ObjectId;
  ownerId: string;
  pillarId: Types.ObjectId;
  title: string;
  cadence: {
    type: "daily" | "weekly-count" | "weekdays";
    times?: number;
    days?: number[];
  };
  target?: {
    unit: string;
    min?: number;
    max?: number;
  } | null;
  isPrivate: boolean;
  order: number;
  archived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICheckin {
  _id: Types.ObjectId;
  ownerId: string;
  habitId?: Types.ObjectId;
  goalId?: Types.ObjectId;
  stepId?: string;
  date: string;
  value?: number;
  done: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface INote {
  _id: Types.ObjectId;
  ownerId: string;
  targetType: "goal" | "habit" | "day" | "week" | "pillar";
  targetId?: Types.ObjectId;
  date?: string;
  week?: string;
  body: string;
  mood?: 1 | 2 | 3 | 4 | 5;
  createdAt: Date;
  updatedAt: Date;
}

export interface IScorecardTarget {
  _id: Types.ObjectId;
  ownerId: string;
  seasonId: Types.ObjectId;
  label: string;
  unit?: string;
  min?: number;
  max?: number;
  kind: "count" | "hours" | "boolean" | "text";
  isPrivate: boolean;
  order: number;
  linkedHabitId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface IScorecardEntry {
  _id: Types.ObjectId;
  ownerId: string;
  week: string;
  targetId: Types.ObjectId;
  value: number | boolean | string;
  met: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IRule {
  _id: Types.ObjectId;
  ownerId: string;
  seasonId: Types.ObjectId;
  text: string;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IQuote {
  _id: Types.ObjectId;
  ownerId: string;
  text: string;
  source?: string;
  tags: string[];
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SettingsSchema = new Schema<ISettings>(
  {
    ownerId: { type: String, default: "me" },
    appName: { type: String, default: "Foundation" },
    mission: { type: String, default: "" },
    filterQuestion: { type: String, default: "" },
    laterItems: { type: [String], default: [] },
    reviewPrompts: {
      type: [String],
      default: [
        "What moved forward this week?",
        "What slipped, and why?",
        "One change for next week.",
        "One thing I explained simply.",
      ],
    },
    timezone: { type: String, default: "Africa/Accra" },
    weekStartsOn: { type: Number, default: 1 },
    reviewDay: { type: Number, default: 0 },
    theme: {
      mode: {
        type: String,
        enum: ["light", "dark", "system"],
        default: "system",
      },
      radiusScale: {
        type: String,
        enum: ["soft", "round", "pill"],
        default: "round",
      },
      textWeight: {
        type: String,
        enum: ["ultralight", "thin", "light"],
        default: "ultralight",
      },
      accent: { type: String, default: null },
    },
    motivation: {
      mode: {
        type: String,
        enum: ["daily-rotate", "random", "pinned"],
        default: "daily-rotate",
      },
      pinnedQuoteId: { type: Schema.Types.ObjectId, ref: "Quote", default: null },
      showOnToday: { type: Boolean, default: true },
    },
    privacy: {
      hidePrivateOnDashboard: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

const SeasonSchema = new Schema<ISeason>(
  {
    ownerId: { type: String, default: "me" },
    name: { type: String, required: true },
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    mission: { type: String, default: "" },
    filter: { type: String, default: "" },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const PillarSchema = new Schema<IPillar>(
  {
    ownerId: { type: String, default: "me" },
    seasonId: { type: Schema.Types.ObjectId, ref: "Season", required: true },
    slug: { type: String, required: true },
    name: { type: String, required: true },
    summary: { type: String, default: "" },
    icon: { type: String, default: "pulse" },
    order: { type: Number, default: 0 },
    weight: { type: Number, default: 5, min: 1, max: 10 },
    isPrivate: { type: Boolean, default: false },
    archived: { type: Boolean, default: false },
  },
  { timestamps: true }
);
PillarSchema.index({ slug: 1 }, { unique: true });
PillarSchema.index({ order: 1 });

const GoalStepSubSchema = new Schema<IGoalStep>(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    done: { type: Boolean, default: false },
    doneAt: { type: Date, default: null },
  },
  { _id: false }
);

const GoalSchema = new Schema<IGoal>(
  {
    ownerId: { type: String, default: "me" },
    pillarId: { type: Schema.Types.ObjectId, ref: "Pillar", required: true },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    kind: {
      type: String,
      enum: ["outcome", "skill", "project"],
      default: "outcome",
    },
    steps: { type: [GoalStepSubSchema], default: [] },
    targetDate: { type: String },
    status: {
      type: String,
      enum: ["not-started", "in-progress", "done", "paused"],
      default: "not-started",
    },
    manualProgress: { type: Number, default: null },
    isPrivate: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    archived: { type: Boolean, default: false },
  },
  { timestamps: true }
);
GoalSchema.index({ pillarId: 1, order: 1 });

const HabitSchema = new Schema<IHabit>(
  {
    ownerId: { type: String, default: "me" },
    pillarId: { type: Schema.Types.ObjectId, ref: "Pillar", required: true },
    title: { type: String, required: true },
    cadence: {
      type: {
        type: String,
        enum: ["daily", "weekly-count", "weekdays"],
        required: true,
      },
      times: { type: Number },
      days: { type: [Number], default: undefined },
    },
    target: {
      type: {
        unit: { type: String, required: true },
        min: { type: Number },
        max: { type: Number },
      },
      default: null,
      _id: false,
    },
    isPrivate: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    archived: { type: Boolean, default: false },
  },
  { timestamps: true }
);
HabitSchema.index({ pillarId: 1, order: 1 });

const CheckinSchema = new Schema<ICheckin>(
  {
    ownerId: { type: String, default: "me" },
    habitId: { type: Schema.Types.ObjectId, ref: "Habit" },
    goalId: { type: Schema.Types.ObjectId, ref: "Goal" },
    stepId: { type: String },
    date: { type: String, required: true },
    value: { type: Number },
    done: { type: Boolean, default: false },
  },
  { timestamps: true }
);
CheckinSchema.index({ date: 1 });
CheckinSchema.index(
  { habitId: 1, date: 1 },
  {
    unique: true,
    partialFilterExpression: { habitId: { $exists: true } },
  }
);
CheckinSchema.index(
  { goalId: 1, stepId: 1, date: 1 },
  {
    unique: true,
    partialFilterExpression: { goalId: { $exists: true } },
  }
);

const NoteSchema = new Schema<INote>(
  {
    ownerId: { type: String, default: "me" },
    targetType: {
      type: String,
      enum: ["goal", "habit", "day", "week", "pillar"],
      required: true,
    },
    targetId: { type: Schema.Types.ObjectId },
    date: { type: String },
    week: { type: String },
    body: { type: String, required: true, maxlength: 2000 },
    mood: { type: Number, enum: [1, 2, 3, 4, 5] },
  },
  { timestamps: true }
);
NoteSchema.index({ targetType: 1, targetId: 1 });
NoteSchema.index({ date: 1 });
NoteSchema.index({ week: 1 });

const ScorecardTargetSchema = new Schema<IScorecardTarget>(
  {
    ownerId: { type: String, default: "me" },
    seasonId: { type: Schema.Types.ObjectId, ref: "Season", required: true },
    label: { type: String, required: true },
    unit: { type: String },
    min: { type: Number },
    max: { type: Number },
    kind: {
      type: String,
      enum: ["count", "hours", "boolean", "text"],
      required: true,
    },
    isPrivate: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    linkedHabitId: { type: Schema.Types.ObjectId, ref: "Habit" },
  },
  { timestamps: true }
);
ScorecardTargetSchema.index({ seasonId: 1, order: 1 });

const ScorecardEntrySchema = new Schema<IScorecardEntry>(
  {
    ownerId: { type: String, default: "me" },
    week: { type: String, required: true },
    targetId: {
      type: Schema.Types.ObjectId,
      ref: "ScorecardTarget",
      required: true,
    },
    value: { type: Schema.Types.Mixed, required: true },
    met: { type: Boolean, default: false },
  },
  { timestamps: true }
);
ScorecardEntrySchema.index({ week: 1, targetId: 1 }, { unique: true });

const RuleSchema = new Schema<IRule>(
  {
    ownerId: { type: String, default: "me" },
    seasonId: { type: Schema.Types.ObjectId, ref: "Season", required: true },
    text: { type: String, required: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);
RuleSchema.index({ seasonId: 1, order: 1 });

const QuoteSchema = new Schema<IQuote>(
  {
    ownerId: { type: String, default: "me" },
    text: { type: String, required: true },
    source: { type: String },
    tags: { type: [String], default: [] },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Settings: Model<ISettings> =
  mongoose.models.Settings ||
  mongoose.model<ISettings>("Settings", SettingsSchema, "settings");

export const Season: Model<ISeason> =
  mongoose.models.Season ||
  mongoose.model<ISeason>("Season", SeasonSchema, "seasons");

export const Pillar: Model<IPillar> =
  mongoose.models.Pillar ||
  mongoose.model<IPillar>("Pillar", PillarSchema, "pillars");

export const Goal: Model<IGoal> =
  mongoose.models.Goal ||
  mongoose.model<IGoal>("Goal", GoalSchema, "goals");

export const Habit: Model<IHabit> =
  mongoose.models.Habit ||
  mongoose.model<IHabit>("Habit", HabitSchema, "habits");

export const Checkin: Model<ICheckin> =
  mongoose.models.Checkin ||
  mongoose.model<ICheckin>("Checkin", CheckinSchema, "checkins");

export const Note: Model<INote> =
  mongoose.models.Note ||
  mongoose.model<INote>("Note", NoteSchema, "notes");

export const ScorecardTarget: Model<IScorecardTarget> =
  mongoose.models.ScorecardTarget ||
  mongoose.model<IScorecardTarget>(
    "ScorecardTarget",
    ScorecardTargetSchema,
    "scorecardTargets"
  );

export const ScorecardEntry: Model<IScorecardEntry> =
  mongoose.models.ScorecardEntry ||
  mongoose.model<IScorecardEntry>(
    "ScorecardEntry",
    ScorecardEntrySchema,
    "scorecardEntries"
  );

export const Rule: Model<IRule> =
  mongoose.models.Rule ||
  mongoose.model<IRule>("Rule", RuleSchema, "rules");

export const Quote: Model<IQuote> =
  mongoose.models.Quote ||
  mongoose.model<IQuote>("Quote", QuoteSchema, "quotes");

