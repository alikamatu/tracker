"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronDownIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  ClockIcon,
  DownloadIcon,
  DragHandleIcon,
  PillarIcon,
  PlusIcon,
  SparkIcon,
  TargetIcon,
  TrashIcon,
  UploadIcon,
} from "../svg/icons";
import {
  Button,
  Field,
  SegmentedControl,
  Sheet,
  TextAreaField,
  Toast,
  Toggle,
} from "../ui/primitives";
import {
  archiveGoal,
  archiveHabit,
  archivePillar,
  createGoal,
  createHabit,
  createPillar,
  createQuote,
  createRule,
  createScorecardTarget,
  deleteQuote,
  deleteRule,
  deleteScorecardTarget,
  logoutAction,
  reorderGoals,
  reorderHabits,
  reorderPillars,
  reorderRules,
  reorderScorecardTargets,
  resetToSeedData,
  updateGoal,
  updateHabit,
  updatePillar,
  updateQuote,
  updateRule,
  updateScorecardTarget,
  updateSettings,
} from "../../actions";
import type { SerializedSettings } from "../../lib/queries";

interface PillarRecord {
  _id: string;
  slug: string;
  name: string;
  summary: string;
  icon: string;
  order: number;
  weight: number;
  isPrivate: boolean;
  archived: boolean;
}

interface GoalRecord {
  _id: string;
  pillarId: string;
  title: string;
  description: string;
  kind: "outcome" | "skill" | "project";
  steps: Array<{ id: string; title: string; done: boolean }>;
  targetDate: string;
  status: "not-started" | "in-progress" | "done" | "paused";
  manualProgress: number | null;
  isPrivate: boolean;
  order: number;
  archived: boolean;
}

interface HabitRecord {
  _id: string;
  pillarId: string;
  title: string;
  cadence: {
    type: "daily" | "weekly-count" | "weekdays";
    times?: number;
    days?: number[];
  };
  target: {
    unit: string;
    min?: number;
    max?: number;
  } | null;
  isPrivate: boolean;
  order: number;
  archived: boolean;
}

interface ScorecardTargetRecord {
  _id: string;
  label: string;
  unit: string;
  min?: number;
  max?: number;
  kind: "count" | "hours" | "boolean" | "text";
  isPrivate: boolean;
  order: number;
  linkedHabitId: string;
}

interface RuleRecord {
  _id: string;
  text: string;
  order: number;
}

interface QuoteRecord {
  _id: string;
  text: string;
  source: string;
  tags: string[];
  active: boolean;
}

const ICON_OPTIONS = [
  "pulse",
  "crescent",
  "arcs",
  "cube",
  "speech",
  "coin",
  "horizon",
];

export function SettingsView({
  settings,
  season,
  pillars,
  goals,
  habits,
  scorecardTargets,
  rules,
  quotes,
}: {
  settings: SerializedSettings;
  season: {
    _id: string;
    name: string;
    startDate: string;
    endDate: string;
    mission: string;
    filter: string;
  };
  pillars: PillarRecord[];
  goals: GoalRecord[];
  habits: HabitRecord[];
  scorecardTargets: ScorecardTargetRecord[];
  rules: RuleRecord[];
  quotes: QuoteRecord[];
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [toast, setToast] = useState<string | null>(null);
  const [motionMode, setMotionMode] = useState<"fluid" | "reduced">("fluid");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  /* General Sheet State */
  const [generalOpen, setGeneralOpen] = useState(false);
  const [appName, setAppName] = useState(settings.appName);
  const [seasonName, setSeasonName] = useState(season.name);
  const [seasonStart, setSeasonStart] = useState(season.startDate);
  const [seasonEnd, setSeasonEnd] = useState(season.endDate);
  const [timezone, setTimezone] = useState(settings.timezone);
  const [mission, setMission] = useState(season.mission || settings.mission);
  const [filterQuestion, setFilterQuestion] = useState(
    season.filter || settings.filterQuestion
  );
  const [laterText, setLaterText] = useState(
    (settings.laterItems || []).join("\n")
  );
  const [promptsText, setPromptsText] = useState(
    (settings.reviewPrompts || []).join("\n")
  );

  /* Pillar Editor Sheet State */
  const [pillarSheet, setPillarSheet] = useState<Partial<PillarRecord> | null>(
    null
  );

  /* Goal Editor Sheet State */
  const [goalSheet, setGoalSheet] = useState<
    (Partial<GoalRecord> & { stepsText?: string }) | null
  >(null);

  /* Habit Editor Sheet State */
  const [habitSheet, setHabitSheet] = useState<
    | (Partial<HabitRecord> & {
        cadenceType?: "daily" | "weekly-count" | "weekdays";
        cadenceTimes?: number;
        cadenceDays?: number[];
        hasTarget?: boolean;
        targetUnit?: string;
        targetMin?: number;
        targetMax?: number;
      })
    | null
  >(null);

  /* Scorecard Target Sheet State */
  const [targetSheet, setTargetSheet] =
    useState<Partial<ScorecardTargetRecord> | null>(null);

  /* Rule Sheet State */
  const [ruleSheet, setRuleSheet] = useState<Partial<RuleRecord> | null>(null);

  /* Quote Sheet State */
  const [quoteSheet, setQuoteSheet] = useState<
    (Partial<QuoteRecord> & { tagsText?: string }) | null
  >(null);

  /* Import Dry-Run State */
  const [importOpen, setImportOpen] = useState(false);
  const [importJsonText, setImportJsonText] = useState("");
  const [dryRunSummary, setDryRunSummary] = useState<Record<
    string,
    number
  > | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  /* Drag state */
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const moveItem = <T extends { _id: string }>(
    list: T[],
    fromIdx: number,
    toIdx: number,
    onReorder: (ids: string[]) => Promise<{ ok: boolean; error?: string }>
  ) => {
    if (toIdx < 0 || toIdx >= list.length || fromIdx === toIdx) return;
    const copy = [...list];
    const [item] = copy.splice(fromIdx, 1);
    copy.splice(toIdx, 0, item);
    const ids = copy.map((x) => x._id);
    startTransition(async () => {
      const res = await onReorder(ids);
      if (res.ok) showToast("Saved");
      else if (res.error) showToast(res.error);
    });
  };

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralOpen(false);
    startTransition(async () => {
      const res = await updateSettings({
        appName,
        seasonName,
        seasonStartDate: seasonStart,
        seasonEndDate: seasonEnd,
        timezone,
        mission,
        filterQuestion,
        laterItems: laterText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        reviewPrompts: promptsText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
      });
      if (res.ok) showToast("Saved");
      else if (res.error) showToast(res.error);
    });
  };

  const handleThemeUpdate = (
    partialTheme: Partial<SerializedSettings["theme"]>
  ) => {
    startTransition(async () => {
      const res = await updateSettings({
        theme: { ...settings.theme, ...partialTheme },
      });
      if (res.ok) showToast("Saved");
      else if (res.error) showToast(res.error);
    });
  };

  const handleMotivationUpdate = (
    partialMotivation: Partial<SerializedSettings["motivation"]>
  ) => {
    startTransition(async () => {
      const res = await updateSettings({
        motivation: { ...settings.motivation, ...partialMotivation },
      });
      if (res.ok) showToast("Saved");
      else if (res.error) showToast(res.error);
    });
  };

  const handlePrivacyToggle = (hidePrivateOnDashboard: boolean) => {
    startTransition(async () => {
      const res = await updateSettings({
        privacy: { hidePrivateOnDashboard },
      });
      if (res.ok) showToast("Saved");
      else if (res.error) showToast(res.error);
    });
  };

  const handleSavePillar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pillarSheet?.name) return;
    const payload = {
      id: pillarSheet._id,
      name: pillarSheet.name,
      slug:
        pillarSheet.slug ||
        pillarSheet.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, ""),
      summary: pillarSheet.summary || "",
      icon: pillarSheet.icon || "pulse",
      weight: Number(pillarSheet.weight || 5),
      isPrivate: Boolean(pillarSheet.isPrivate),
      archived: Boolean(pillarSheet.archived),
    };
    setPillarSheet(null);
    startTransition(async () => {
      const res = payload.id
        ? await updatePillar(payload)
        : await createPillar(payload);
      if (res.ok) showToast("Saved");
      else if (res.error) showToast(res.error);
    });
  };

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalSheet?.title || !goalSheet?.pillarId) return;
    const existingStepsByTitle = new Map(
      (goalSheet.steps || []).map((s) => [s.title.toLowerCase(), s])
    );
    const stepLines = (goalSheet.stepsText ?? "")
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const steps = stepLines.map((line, idx) => {
      const match = existingStepsByTitle.get(line.toLowerCase());
      return {
        id:
          match?.id ||
          `step-${idx + 1}-${line
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .slice(0, 20)}`,
        title: line,
        done: match?.done ?? false,
      };
    });

    const payload = {
      id: goalSheet._id,
      pillarId: goalSheet.pillarId,
      title: goalSheet.title,
      description: goalSheet.description || "",
      kind: goalSheet.kind || "outcome",
      steps,
      targetDate: goalSheet.targetDate || "",
      status: goalSheet.status || "in-progress",
      manualProgress: goalSheet.manualProgress ?? null,
      isPrivate: Boolean(goalSheet.isPrivate),
      archived: Boolean(goalSheet.archived),
    };
    setGoalSheet(null);
    startTransition(async () => {
      const res = payload.id
        ? await updateGoal(payload)
        : await createGoal(payload);
      if (res.ok) showToast("Saved");
      else if (res.error) showToast(res.error);
    });
  };

  const handleSaveHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!habitSheet?.title || !habitSheet?.pillarId) return;
    const cadenceType = habitSheet.cadenceType || "daily";
    const cadence =
      cadenceType === "weekly-count"
        ? {
            type: "weekly-count" as const,
            times: Number(habitSheet.cadenceTimes || 3),
          }
        : cadenceType === "weekdays"
        ? {
            type: "weekdays" as const,
            days:
              habitSheet.cadenceDays && habitSheet.cadenceDays.length > 0
                ? habitSheet.cadenceDays
                : [1, 2, 3, 4, 5],
          }
        : { type: "daily" as const };

    const target =
      habitSheet.hasTarget && habitSheet.targetUnit
        ? {
            unit: habitSheet.targetUnit,
            min:
              habitSheet.targetMin !== undefined
                ? Number(habitSheet.targetMin)
                : undefined,
            max:
              habitSheet.targetMax !== undefined
                ? Number(habitSheet.targetMax)
                : undefined,
          }
        : null;

    const payload = {
      id: habitSheet._id,
      pillarId: habitSheet.pillarId,
      title: habitSheet.title,
      cadence,
      target,
      isPrivate: Boolean(habitSheet.isPrivate),
      archived: Boolean(habitSheet.archived),
    };
    setHabitSheet(null);
    startTransition(async () => {
      const res = payload.id
        ? await updateHabit(payload)
        : await createHabit(payload);
      if (res.ok) showToast("Saved");
      else if (res.error) showToast(res.error);
    });
  };

  const handleSaveTarget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetSheet?.label) return;
    const payload = {
      id: targetSheet._id,
      label: targetSheet.label,
      kind: targetSheet.kind || "count",
      unit: targetSheet.unit || undefined,
      min:
        targetSheet.min !== undefined && String(targetSheet.min) !== ""
          ? Number(targetSheet.min)
          : undefined,
      max:
        targetSheet.max !== undefined && String(targetSheet.max) !== ""
          ? Number(targetSheet.max)
          : undefined,
      isPrivate: Boolean(targetSheet.isPrivate),
      linkedHabitId: targetSheet.linkedHabitId || undefined,
    };
    setTargetSheet(null);
    startTransition(async () => {
      const res = payload.id
        ? await updateScorecardTarget(payload)
        : await createScorecardTarget(payload);
      if (res.ok) showToast("Saved");
      else if (res.error) showToast(res.error);
    });
  };

  const handleSaveRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ruleSheet?.text) return;
    const payload = {
      id: ruleSheet._id,
      text: ruleSheet.text,
    };
    setRuleSheet(null);
    startTransition(async () => {
      const res = payload.id
        ? await updateRule(payload)
        : await createRule(payload);
      if (res.ok) showToast("Saved");
      else if (res.error) showToast(res.error);
    });
  };

  const handleSaveQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoteSheet?.text) return;
    const payload = {
      id: quoteSheet._id,
      text: quoteSheet.text,
      source: quoteSheet.source || "",
      tags: (quoteSheet.tagsText ?? "")
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      active: quoteSheet.active !== false,
    };
    setQuoteSheet(null);
    startTransition(async () => {
      const res = payload.id
        ? await updateQuote(payload)
        : await createQuote(payload);
      if (res.ok) showToast("Saved");
      else if (res.error) showToast(res.error);
    });
  };

  const handlePreviewImport = async () => {
    setImportError(null);
    setDryRunSummary(null);
    try {
      const parsed = JSON.parse(importJsonText);
      const res = await fetch("/api/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: parsed, dryRun: true }),
      });
      const json = await res.json();
      if (!json.ok) {
        setImportError(json.error || "Validation failed.");
      } else {
        setDryRunSummary(json.summary);
      }
    } catch {
      setImportError("Invalid JSON format. Check your file or text.");
    }
  };

  const handleExecuteImport = async () => {
    setImportError(null);
    try {
      const parsed = JSON.parse(importJsonText);
      const res = await fetch("/api/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: parsed, dryRun: false }),
      });
      const json = await res.json();
      if (!json.ok) {
        setImportError(json.error || "Import failed.");
      } else {
        setImportOpen(false);
        setImportJsonText("");
        setDryRunSummary(null);
        showToast("Imported dataset");
        router.refresh();
      }
    } catch {
      setImportError("Import failed.");
    }
  };

  return (
    <div className="mx-auto w-full max-w-[720px] space-y-14">
      <header className="space-y-2">
        <h1 className="text-display">Settings</h1>
        <p className="text-caption" style={{ color: "var(--text-2)" }}>
          Every label, pillar, goal, habit, and rule is stored in MongoDB.
        </p>
      </header>

      {/* 1. General */}
      <section className="space-y-3">
        <h2 className="text-caption" style={{ color: "var(--text-2)" }}>
          General
        </h2>
        <div className="r-md surface divide-y divide-[var(--line)] overflow-hidden">
          <button
            type="button"
            onClick={() => setGeneralOpen(true)}
            className="w-full min-h-[60px] px-5 py-4 flex items-center justify-between gap-4 text-left interactive-row cursor-pointer"
          >
            <div>
              <p className="text-body">{settings.appName}</p>
              <p className="text-caption" style={{ color: "var(--text-2)" }}>
                {season.name} · {season.startDate} to {season.endDate} ·{" "}
                {settings.timezone}
              </p>
            </div>
            <ChevronRightIcon size={18} />
          </button>
        </div>
      </section>

      {/* 2. Appearance */}
      <section className="space-y-3">
        <h2 className="text-caption" style={{ color: "var(--text-2)" }}>
          Appearance
        </h2>
        <div className="r-md surface divide-y divide-[var(--line)] p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="text-body">Mode</span>
            <SegmentedControl
              ariaLabel="Theme mode"
              value={settings.theme.mode}
              onChange={(mode) => handleThemeUpdate({ mode })}
              options={[
                { value: "light", label: "Light" },
                { value: "dark", label: "Dark" },
                { value: "system", label: "System" },
              ]}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
            <span className="text-body">Corner softness</span>
            <SegmentedControl
              ariaLabel="Corner softness"
              value={settings.theme.radiusScale}
              onChange={(radiusScale) => handleThemeUpdate({ radiusScale })}
              options={[
                { value: "soft", label: "Soft" },
                { value: "round", label: "Round" },
                { value: "pill", label: "Pill" },
              ]}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
            <span className="text-body">Typography weight</span>
            <SegmentedControl
              ariaLabel="Typography weight"
              value={settings.theme.textWeight}
              onChange={(textWeight) => handleThemeUpdate({ textWeight })}
              options={[
                { value: "ultralight", label: "Ultralight" },
                { value: "thin", label: "Thin" },
                { value: "light", label: "Light" },
              ]}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
            <span className="text-body">Motion</span>
            <SegmentedControl
              ariaLabel="Motion preference"
              value={motionMode}
              onChange={(next) => {
                setMotionMode(next);
                if (next === "reduced") {
                  document.documentElement.setAttribute(
                    "data-motion",
                    "reduced"
                  );
                } else {
                  document.documentElement.removeAttribute("data-motion");
                }
                showToast(next === "reduced" ? "Reduced motion" : "Fluid motion");
              }}
              options={[
                { value: "fluid", label: "Fluid" },
                { value: "reduced", label: "Reduced" },
              ]}
            />
          </div>
        </div>
      </section>

      {/* 3. Privacy */}
      <section className="space-y-3">
        <h2 className="text-caption" style={{ color: "var(--text-2)" }}>
          Privacy
        </h2>
        <div className="r-md surface p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-body">Hide private items on dashboard</p>
            <p className="text-caption" style={{ color: "var(--text-2)" }}>
              Masks private habit and goal labels on Today, Season, and Week.
            </p>
          </div>
          <Toggle
            checked={settings.privacy.hidePrivateOnDashboard}
            onChange={handlePrivacyToggle}
            label="Hide private items on dashboard"
          />
        </div>
      </section>

      {/* 4. Pillars (with drag reorder) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-caption" style={{ color: "var(--text-2)" }}>
            Pillars ({pillars.length})
          </h2>
          <button
            type="button"
            onClick={() =>
              setPillarSheet({
                name: "",
                slug: "",
                summary: "",
                icon: "pulse",
                weight: 7,
                isPrivate: false,
                archived: false,
              })
            }
            className="inline-flex items-center gap-1 text-caption cursor-pointer"
          >
            <PlusIcon size={16} /> Add pillar
          </button>
        </div>

        <ul className="r-md surface divide-y divide-[var(--line)] overflow-hidden">
          {pillars.map((p, idx) => (
            <li
              key={p._id}
              draggable
              onDragStart={() => setDragIndex(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIndex !== null) {
                  moveItem(pillars, dragIndex, idx, reorderPillars);
                  setDragIndex(null);
                }
              }}
              className="min-h-[60px] px-4 py-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className="cursor-grab p-1"
                  style={{ color: "var(--text-3)" }}
                  title="Drag to reorder"
                >
                  <DragHandleIcon size={18} />
                </span>
                <PillarIcon name={p.icon} size={20} />
                <div className="min-w-0">
                  <p className="text-body truncate">
                    {p.name}
                    {p.archived ? " (Archived)" : ""}
                  </p>
                  <p
                    className="text-caption tabular-nums"
                    style={{ color: "var(--text-2)" }}
                  >
                    Weight {p.weight}
                    {p.isPrivate ? " · Private" : ""}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  aria-label={`Move ${p.name} up`}
                  onClick={() =>
                    moveItem(pillars, idx, idx - 1, reorderPillars)
                  }
                  className="p-2 r-pill hover:opacity-70 cursor-pointer"
                >
                  <ChevronUpIcon size={16} />
                </button>
                <button
                  type="button"
                  aria-label={`Move ${p.name} down`}
                  onClick={() =>
                    moveItem(pillars, idx, idx + 1, reorderPillars)
                  }
                  className="p-2 r-pill hover:opacity-70 cursor-pointer"
                >
                  <ChevronDownIcon size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => setPillarSheet(p)}
                  className="px-3 py-1.5 text-caption r-pill surface-2 cursor-pointer"
                >
                  Edit
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* 5. Habits */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-caption" style={{ color: "var(--text-2)" }}>
            Habits ({habits.length})
          </h2>
          <button
            type="button"
            onClick={() =>
              setHabitSheet({
                pillarId: pillars[0]?._id || "",
                title: "",
                cadenceType: "daily",
                cadenceTimes: 3,
                hasTarget: false,
                targetUnit: "h",
                targetMin: 2,
                targetMax: 3,
                isPrivate: false,
                archived: false,
              })
            }
            className="inline-flex items-center gap-1 text-caption cursor-pointer"
          >
            <PlusIcon size={16} /> Add habit
          </button>
        </div>

        <ul className="r-md surface divide-y divide-[var(--line)] overflow-hidden">
          {habits.map((h, idx) => (
            <li
              key={h._id}
              className="min-h-[58px] px-5 py-3 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-body truncate">
                  {h.title}
                  {h.archived ? " (Archived)" : ""}
                </p>
                <p className="text-caption" style={{ color: "var(--text-2)" }}>
                  {h.cadence.type === "daily"
                    ? "Daily"
                    : `${h.cadence.times ?? 3}x per week`}
                  {h.target
                    ? ` · ${h.target.min ?? 1} ${h.target.unit}`
                    : ""}
                  {h.isPrivate ? " · Private" : ""}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  aria-label={`Move ${h.title} up`}
                  onClick={() => moveItem(habits, idx, idx - 1, reorderHabits)}
                  className="p-2 r-pill hover:opacity-70 cursor-pointer"
                >
                  <ChevronUpIcon size={16} />
                </button>
                <button
                  type="button"
                  aria-label={`Move ${h.title} down`}
                  onClick={() => moveItem(habits, idx, idx + 1, reorderHabits)}
                  className="p-2 r-pill hover:opacity-70 cursor-pointer"
                >
                  <ChevronDownIcon size={16} />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setHabitSheet({
                      ...h,
                      cadenceType: h.cadence.type,
                      cadenceTimes: h.cadence.times ?? 3,
                      cadenceDays: h.cadence.days ?? [1, 2, 3, 4, 5],
                      hasTarget: Boolean(h.target),
                      targetUnit: h.target?.unit ?? "h",
                      targetMin: h.target?.min ?? 1,
                      targetMax: h.target?.max,
                    })
                  }
                  className="px-3 py-1.5 text-caption r-pill surface-2 cursor-pointer"
                >
                  Edit
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* 6. Goals & Steps */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-caption" style={{ color: "var(--text-2)" }}>
            Goals & steps ({goals.length})
          </h2>
          <button
            type="button"
            onClick={() =>
              setGoalSheet({
                pillarId: pillars[0]?._id || "",
                title: "",
                description: "",
                kind: "outcome",
                status: "in-progress",
                targetDate: "2026-12-31",
                steps: [],
                stepsText: "",
                isPrivate: false,
                archived: false,
              })
            }
            className="inline-flex items-center gap-1 text-caption cursor-pointer"
          >
            <PlusIcon size={16} /> Add goal
          </button>
        </div>

        <ul className="r-md surface divide-y divide-[var(--line)] overflow-hidden">
          {goals.map((g, idx) => {
            const pillarName =
              pillars.find((p) => p._id === g.pillarId)?.name ?? "";
            return (
              <li
                key={g._id}
                className="min-h-[58px] px-5 py-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-body truncate">
                    {g.title}
                    {g.archived ? " (Archived)" : ""}
                  </p>
                  <p
                    className="text-caption tabular-nums"
                    style={{ color: "var(--text-2)" }}
                  >
                    {pillarName} · {g.steps.length} steps
                    {g.isPrivate ? " · Private" : ""}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    aria-label={`Move ${g.title} up`}
                    onClick={() => moveItem(goals, idx, idx - 1, reorderGoals)}
                    className="p-2 r-pill hover:opacity-70 cursor-pointer"
                  >
                    <ChevronUpIcon size={16} />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${g.title} down`}
                    onClick={() => moveItem(goals, idx, idx + 1, reorderGoals)}
                    className="p-2 r-pill hover:opacity-70 cursor-pointer"
                  >
                    <ChevronDownIcon size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setGoalSheet({
                        ...g,
                        stepsText: g.steps.map((s) => s.title).join("\n"),
                      })
                    }
                    className="px-3 py-1.5 text-caption r-pill surface-2 cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* 7. Weekly Scorecard Targets */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-caption" style={{ color: "var(--text-2)" }}>
            Scorecard targets ({scorecardTargets.length})
          </h2>
          <button
            type="button"
            onClick={() =>
              setTargetSheet({
                label: "",
                kind: "count",
                unit: "sessions",
                min: 3,
                max: 5,
                isPrivate: false,
                linkedHabitId: "",
              })
            }
            className="inline-flex items-center gap-1 text-caption cursor-pointer"
          >
            <PlusIcon size={16} /> Add target
          </button>
        </div>

        <ul className="r-md surface divide-y divide-[var(--line)] overflow-hidden">
          {scorecardTargets.map((t, idx) => (
            <li
              key={t._id}
              className="min-h-[56px] px-5 py-3 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-body truncate">{t.label}</p>
                <p className="text-caption" style={{ color: "var(--text-2)" }}>
                  {t.kind}
                  {t.min !== undefined ? ` · min ${t.min}` : ""}
                  {t.unit ? ` ${t.unit}` : ""}
                  {t.isPrivate ? " · Private" : ""}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  aria-label={`Move ${t.label} up`}
                  onClick={() =>
                    moveItem(
                      scorecardTargets,
                      idx,
                      idx - 1,
                      reorderScorecardTargets
                    )
                  }
                  className="p-2 r-pill hover:opacity-70 cursor-pointer"
                >
                  <ChevronUpIcon size={16} />
                </button>
                <button
                  type="button"
                  aria-label={`Move ${t.label} down`}
                  onClick={() =>
                    moveItem(
                      scorecardTargets,
                      idx,
                      idx + 1,
                      reorderScorecardTargets
                    )
                  }
                  className="p-2 r-pill hover:opacity-70 cursor-pointer"
                >
                  <ChevronDownIcon size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => setTargetSheet(t)}
                  className="px-3 py-1.5 text-caption r-pill surface-2 cursor-pointer"
                >
                  Edit
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* 8. Rules */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-caption" style={{ color: "var(--text-2)" }}>
            Rules ({rules.length})
          </h2>
          <button
            type="button"
            onClick={() => setRuleSheet({ text: "" })}
            className="inline-flex items-center gap-1 text-caption cursor-pointer"
          >
            <PlusIcon size={16} /> Add rule
          </button>
        </div>

        <ul className="r-md surface divide-y divide-[var(--line)] overflow-hidden">
          {rules.map((r, idx) => (
            <li
              key={r._id}
              className="min-h-[54px] px-5 py-3 flex items-center justify-between gap-3"
            >
              <p className="text-body truncate">{r.text}</p>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  aria-label="Move rule up"
                  onClick={() => moveItem(rules, idx, idx - 1, reorderRules)}
                  className="p-2 r-pill hover:opacity-70 cursor-pointer"
                >
                  <ChevronUpIcon size={16} />
                </button>
                <button
                  type="button"
                  aria-label="Move rule down"
                  onClick={() => moveItem(rules, idx, idx + 1, reorderRules)}
                  className="p-2 r-pill hover:opacity-70 cursor-pointer"
                >
                  <ChevronDownIcon size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => setRuleSheet(r)}
                  className="px-3 py-1.5 text-caption r-pill surface-2 cursor-pointer"
                >
                  Edit
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* 9. Motivation Quotes Library */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-caption" style={{ color: "var(--text-2)" }}>
            Motivation library ({quotes.length})
          </h2>
          <button
            type="button"
            onClick={() =>
              setQuoteSheet({
                text: "",
                source: "Foundation",
                tagsText: "season",
                active: true,
              })
            }
            className="inline-flex items-center gap-1 text-caption cursor-pointer"
          >
            <PlusIcon size={16} /> Add quote
          </button>
        </div>

        <div className="r-md surface p-5 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <span className="text-body">Show quote on Today</span>
            <Toggle
              checked={settings.motivation.showOnToday}
              onChange={(showOnToday) =>
                handleMotivationUpdate({ showOnToday })
              }
              label="Show quote on Today"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[var(--line)]">
            <span className="text-body">Rotation</span>
            <SegmentedControl
              ariaLabel="Motivation rotation"
              value={settings.motivation.mode}
              onChange={(mode) => handleMotivationUpdate({ mode })}
              options={[
                { value: "daily-rotate", label: "Daily rotate" },
                { value: "pinned", label: "Pinned" },
              ]}
            />
          </div>
        </div>

        <ul className="r-md surface divide-y divide-[var(--line)] overflow-hidden">
          {quotes.map((q) => (
            <li
              key={q._id}
              className="px-5 py-3.5 flex items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <p
                  className="text-body truncate"
                  style={{
                    color: q.active ? "var(--text)" : "var(--text-3)",
                  }}
                >
                  “{q.text}”
                </p>
                {q.source && (
                  <p
                    className="text-caption"
                    style={{ color: "var(--text-2)" }}
                  >
                    {q.source}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {settings.motivation.mode === "pinned" && (
                  <button
                    type="button"
                    onClick={() =>
                      handleMotivationUpdate({ pinnedQuoteId: q._id })
                    }
                    className="px-3 py-1 text-caption r-pill surface-2 cursor-pointer"
                  >
                    {settings.motivation.pinnedQuoteId === q._id
                      ? "Pinned"
                      : "Pin"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() =>
                    setQuoteSheet({
                      ...q,
                      tagsText: (q.tags || []).join(", "),
                    })
                  }
                  className="px-3 py-1.5 text-caption r-pill surface-2 cursor-pointer"
                >
                  Edit
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* 10. Data & Session */}
      <section className="space-y-3">
        <h2 className="text-caption" style={{ color: "var(--text-2)" }}>
          Data & session
        </h2>
        <div className="r-md surface p-5 flex flex-wrap items-center gap-3">
          <a
            href="/api/export"
            download="foundation-export.json"
            className="inline-flex items-center justify-center gap-2 r-pill px-5 min-h-[44px] text-body surface-2 pressable"
          >
            <DownloadIcon size={17} />
            Export JSON
          </a>
          <Button variant="secondary" onClick={() => setImportOpen(true)}>
            <UploadIcon size={17} />
            Import JSON
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              if (
                window.confirm(
                  "Reset database to initial Foundation Season seed data?"
                )
              ) {
                startTransition(async () => {
                  const res = await resetToSeedData();
                  if (res.ok) showToast("Reset complete");
                  else if (res.error) showToast(res.error);
                });
              }
            }}
          >
            <ClockIcon size={17} />
            Reset to seed
          </Button>
          <Button
            variant="text"
            onClick={() => {
              startTransition(async () => {
                await logoutAction();
                router.push("/login");
              });
            }}
          >
            Sign out
          </Button>
        </div>
      </section>

      {/* General Settings Sheet */}
      <Sheet
        open={generalOpen}
        onClose={() => setGeneralOpen(false)}
        title="General settings"
      >
        <form onSubmit={handleSaveGeneral} className="space-y-4">
          <Field
            label="App name"
            value={appName}
            onChange={(e) => setAppName(e.target.value)}
          />
          <Field
            label="Season name"
            value={seasonName}
            onChange={(e) => setSeasonName(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-3">
            <Field
              label="Start date (YYYY-MM-DD)"
              value={seasonStart}
              onChange={(e) => setSeasonStart(e.target.value)}
            />
            <Field
              label="End date (YYYY-MM-DD)"
              value={seasonEnd}
              onChange={(e) => setSeasonEnd(e.target.value)}
            />
          </div>
          <Field
            label="Timezone (IANA)"
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
          />
          <TextAreaField
            label="Season mission"
            rows={4}
            value={mission}
            onChange={(e) => setMission(e.target.value)}
          />
          <Field
            label="Decision filter question"
            value={filterQuestion}
            onChange={(e) => setFilterQuestion(e.target.value)}
          />
          <TextAreaField
            label="Sunday review prompts (one per line)"
            rows={4}
            value={promptsText}
            onChange={(e) => setPromptsText(e.target.value)}
          />
          <TextAreaField
            label="Later list (one per line)"
            rows={3}
            value={laterText}
            onChange={(e) => setLaterText(e.target.value)}
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setGeneralOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Save</Button>
          </div>
        </form>
      </Sheet>

      {/* Pillar Editor Sheet */}
      <Sheet
        open={Boolean(pillarSheet)}
        onClose={() => setPillarSheet(null)}
        title={pillarSheet?._id ? "Edit pillar" : "Add pillar"}
      >
        {pillarSheet && (
          <form onSubmit={handleSavePillar} className="space-y-4">
            <Field
              label="Name"
              value={pillarSheet.name || ""}
              onChange={(e) =>
                setPillarSheet({ ...pillarSheet, name: e.target.value })
              }
              required
            />
            <Field
              label="Slug"
              value={pillarSheet.slug || ""}
              onChange={(e) =>
                setPillarSheet({ ...pillarSheet, slug: e.target.value })
              }
              placeholder="e.g. health"
            />
            <TextAreaField
              label="Summary"
              rows={2}
              value={pillarSheet.summary || ""}
              onChange={(e) =>
                setPillarSheet({ ...pillarSheet, summary: e.target.value })
              }
            />
            <div className="grid grid-cols-2 gap-3">
              <Field
                label="Weight (1–10)"
                type="number"
                min={1}
                max={10}
                value={pillarSheet.weight ?? 5}
                onChange={(e) =>
                  setPillarSheet({
                    ...pillarSheet,
                    weight: Number(e.target.value),
                  })
                }
              />
              <label className="block">
                <span
                  className="block text-caption mb-1.5"
                  style={{ color: "var(--text-2)" }}
                >
                  Icon
                </span>
                <select
                  value={pillarSheet.icon || "pulse"}
                  onChange={(e) =>
                    setPillarSheet({ ...pillarSheet, icon: e.target.value })
                  }
                  className="w-full min-h-[48px] px-4 r-sm surface text-body border-0"
                >
                  {ICON_OPTIONS.map((ic) => (
                    <option key={ic} value={ic}>
                      {ic}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="flex items-center justify-between pt-2">
              <span className="text-body">Private pillar</span>
              <Toggle
                checked={Boolean(pillarSheet.isPrivate)}
                onChange={(isPrivate) =>
                  setPillarSheet({ ...pillarSheet, isPrivate })
                }
                label="Private pillar"
              />
            </div>
            {pillarSheet._id && (
              <div className="flex items-center justify-between pt-2">
                <span className="text-body">Archived</span>
                <Toggle
                  checked={Boolean(pillarSheet.archived)}
                  onChange={(archived) => {
                    setPillarSheet({ ...pillarSheet, archived });
                    startTransition(async () => {
                      await archivePillar(pillarSheet._id!, archived);
                    });
                  }}
                  label="Archived"
                />
              </div>
            )}
            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setPillarSheet(null)}
              >
                Cancel
              </Button>
              <Button type="submit">Save</Button>
            </div>
          </form>
        )}
      </Sheet>

      {/* Goal Editor Sheet */}
      <Sheet
        open={Boolean(goalSheet)}
        onClose={() => setGoalSheet(null)}
        title={goalSheet?._id ? "Edit goal" : "Add goal"}
      >
        {goalSheet && (
          <form onSubmit={handleSaveGoal} className="space-y-4">
            <label className="block">
              <span
                className="block text-caption mb-1.5"
                style={{ color: "var(--text-2)" }}
              >
                Pillar
              </span>
              <select
                value={goalSheet.pillarId || ""}
                onChange={(e) =>
                  setGoalSheet({ ...goalSheet, pillarId: e.target.value })
                }
                className="w-full min-h-[48px] px-4 r-sm surface text-body border-0"
              >
                {pillars.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <Field
              label="Title"
              value={goalSheet.title || ""}
              onChange={(e) =>
                setGoalSheet({ ...goalSheet, title: e.target.value })
              }
              required
            />
            <TextAreaField
              label="Description"
              rows={2}
              value={goalSheet.description || ""}
              onChange={(e) =>
                setGoalSheet({ ...goalSheet, description: e.target.value })
              }
            />
            <div className="grid grid-cols-2 gap-3">
              <Field
                label="Target date (YYYY-MM-DD)"
                value={goalSheet.targetDate || ""}
                onChange={(e) =>
                  setGoalSheet({ ...goalSheet, targetDate: e.target.value })
                }
              />
              <label className="block">
                <span
                  className="block text-caption mb-1.5"
                  style={{ color: "var(--text-2)" }}
                >
                  Kind
                </span>
                <select
                  value={goalSheet.kind || "outcome"}
                  onChange={(e) =>
                    setGoalSheet({
                      ...goalSheet,
                      kind: e.target.value as GoalRecord["kind"],
                    })
                  }
                  className="w-full min-h-[48px] px-4 r-sm surface text-body border-0"
                >
                  <option value="outcome">Outcome</option>
                  <option value="skill">Skill</option>
                  <option value="project">Project</option>
                </select>
              </label>
            </div>
            <TextAreaField
              label="Checklist steps (one per line)"
              rows={6}
              value={goalSheet.stepsText ?? ""}
              onChange={(e) =>
                setGoalSheet({ ...goalSheet, stepsText: e.target.value })
              }
              placeholder="One step per line..."
            />
            <div className="flex items-center justify-between pt-2">
              <span className="text-body">Private goal</span>
              <Toggle
                checked={Boolean(goalSheet.isPrivate)}
                onChange={(isPrivate) =>
                  setGoalSheet({ ...goalSheet, isPrivate })
                }
                label="Private goal"
              />
            </div>
            {goalSheet._id && (
              <div className="flex items-center justify-between pt-2">
                <span className="text-body">Archived</span>
                <Toggle
                  checked={Boolean(goalSheet.archived)}
                  onChange={(archived) => {
                    setGoalSheet({ ...goalSheet, archived });
                    startTransition(async () => {
                      await archiveGoal(goalSheet._id!, archived);
                    });
                  }}
                  label="Archived"
                />
              </div>
            )}
            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setGoalSheet(null)}
              >
                Cancel
              </Button>
              <Button type="submit">Save</Button>
            </div>
          </form>
        )}
      </Sheet>

      {/* Habit Editor Sheet */}
      <Sheet
        open={Boolean(habitSheet)}
        onClose={() => setHabitSheet(null)}
        title={habitSheet?._id ? "Edit habit" : "Add habit"}
      >
        {habitSheet && (
          <form onSubmit={handleSaveHabit} className="space-y-4">
            <label className="block">
              <span
                className="block text-caption mb-1.5"
                style={{ color: "var(--text-2)" }}
              >
                Pillar
              </span>
              <select
                value={habitSheet.pillarId || ""}
                onChange={(e) =>
                  setHabitSheet({ ...habitSheet, pillarId: e.target.value })
                }
                className="w-full min-h-[48px] px-4 r-sm surface text-body border-0"
              >
                {pillars.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <Field
              label="Title"
              value={habitSheet.title || ""}
              onChange={(e) =>
                setHabitSheet({ ...habitSheet, title: e.target.value })
              }
              required
            />
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span
                  className="block text-caption mb-1.5"
                  style={{ color: "var(--text-2)" }}
                >
                  Cadence
                </span>
                <select
                  value={habitSheet.cadenceType || "daily"}
                  onChange={(e) =>
                    setHabitSheet({
                      ...habitSheet,
                      cadenceType: e.target.value as
                        | "daily"
                        | "weekly-count"
                        | "weekdays",
                    })
                  }
                  className="w-full min-h-[48px] px-4 r-sm surface text-body border-0"
                >
                  <option value="daily">Daily</option>
                  <option value="weekly-count">N times per week</option>
                  <option value="weekdays">Specific weekdays</option>
                </select>
              </label>
              {habitSheet.cadenceType === "weekly-count" && (
                <Field
                  label="Times per week"
                  type="number"
                  min={1}
                  max={7}
                  value={habitSheet.cadenceTimes ?? 3}
                  onChange={(e) =>
                    setHabitSheet({
                      ...habitSheet,
                      cadenceTimes: Number(e.target.value),
                    })
                  }
                />
              )}
            </div>

            {habitSheet.cadenceType === "weekdays" && (
              <div className="space-y-2">
                <span
                  className="block text-caption"
                  style={{ color: "var(--text-2)" }}
                >
                  Days of week
                </span>
                <div className="flex items-center gap-2">
                  {[
                    { day: 1, label: "Mon" },
                    { day: 2, label: "Tue" },
                    { day: 3, label: "Wed" },
                    { day: 4, label: "Thu" },
                    { day: 5, label: "Fri" },
                    { day: 6, label: "Sat" },
                    { day: 0, label: "Sun" },
                  ].map((d) => {
                    const days = habitSheet.cadenceDays ?? [1, 2, 3, 4, 5];
                    const selected = days.includes(d.day);
                    return (
                      <button
                        key={d.day}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          const next = selected
                            ? days.filter((x) => x !== d.day)
                            : [...days, d.day];
                          setHabitSheet({
                            ...habitSheet,
                            cadenceDays: next.length > 0 ? next : [d.day],
                          });
                        }}
                        className="h-9 px-3 r-pill text-caption cursor-pointer"
                        style={{
                          backgroundColor: selected
                            ? "var(--text)"
                            : "var(--surface)",
                          color: selected
                            ? "var(--ink-inverse)"
                            : "var(--text-2)",
                        }}
                      >
                        {d.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <span className="text-body">Track numeric value (e.g. hours)</span>
              <Toggle
                checked={Boolean(habitSheet.hasTarget)}
                onChange={(hasTarget) =>
                  setHabitSheet({ ...habitSheet, hasTarget })
                }
                label="Track numeric value"
              />
            </div>

            {habitSheet.hasTarget && (
              <div className="grid grid-cols-3 gap-3">
                <Field
                  label="Unit"
                  value={habitSheet.targetUnit || "h"}
                  onChange={(e) =>
                    setHabitSheet({
                      ...habitSheet,
                      targetUnit: e.target.value,
                    })
                  }
                />
                <Field
                  label="Min"
                  type="number"
                  step="0.5"
                  value={habitSheet.targetMin ?? 1}
                  onChange={(e) =>
                    setHabitSheet({
                      ...habitSheet,
                      targetMin: Number(e.target.value),
                    })
                  }
                />
                <Field
                  label="Max"
                  type="number"
                  step="0.5"
                  value={habitSheet.targetMax ?? ""}
                  onChange={(e) =>
                    setHabitSheet({
                      ...habitSheet,
                      targetMax: e.target.value
                        ? Number(e.target.value)
                        : undefined,
                    })
                  }
                />
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <span className="text-body">Private habit</span>
              <Toggle
                checked={Boolean(habitSheet.isPrivate)}
                onChange={(isPrivate) =>
                  setHabitSheet({ ...habitSheet, isPrivate })
                }
                label="Private habit"
              />
            </div>

            {habitSheet._id && (
              <div className="flex items-center justify-between pt-2">
                <span className="text-body">Archived</span>
                <Toggle
                  checked={Boolean(habitSheet.archived)}
                  onChange={(archived) => {
                    setHabitSheet({ ...habitSheet, archived });
                    startTransition(async () => {
                      await archiveHabit(habitSheet._id!, archived);
                    });
                  }}
                  label="Archived"
                />
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setHabitSheet(null)}
              >
                Cancel
              </Button>
              <Button type="submit">Save</Button>
            </div>
          </form>
        )}
      </Sheet>

      {/* Scorecard Target Sheet */}
      <Sheet
        open={Boolean(targetSheet)}
        onClose={() => setTargetSheet(null)}
        title={targetSheet?._id ? "Edit target" : "Add target"}
      >
        {targetSheet && (
          <form onSubmit={handleSaveTarget} className="space-y-4">
            <Field
              label="Label"
              value={targetSheet.label || ""}
              onChange={(e) =>
                setTargetSheet({ ...targetSheet, label: e.target.value })
              }
              required
            />
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span
                  className="block text-caption mb-1.5"
                  style={{ color: "var(--text-2)" }}
                >
                  Kind
                </span>
                <select
                  value={targetSheet.kind || "count"}
                  onChange={(e) =>
                    setTargetSheet({
                      ...targetSheet,
                      kind: e.target.value as ScorecardTargetRecord["kind"],
                    })
                  }
                  className="w-full min-h-[48px] px-4 r-sm surface text-body border-0"
                >
                  <option value="count">Count</option>
                  <option value="hours">Hours</option>
                  <option value="boolean">Boolean</option>
                  <option value="text">Text</option>
                </select>
              </label>
              <Field
                label="Unit"
                value={targetSheet.unit || ""}
                onChange={(e) =>
                  setTargetSheet({ ...targetSheet, unit: e.target.value })
                }
                placeholder="sessions, h, days..."
              />
            </div>

            {(targetSheet.kind === "count" || targetSheet.kind === "hours") && (
              <div className="grid grid-cols-2 gap-3">
                <Field
                  label="Min target"
                  type="number"
                  value={targetSheet.min ?? ""}
                  onChange={(e) =>
                    setTargetSheet({
                      ...targetSheet,
                      min: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                />
                <Field
                  label="Max target"
                  type="number"
                  value={targetSheet.max ?? ""}
                  onChange={(e) =>
                    setTargetSheet({
                      ...targetSheet,
                      max: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                />
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <span className="text-body">Private target</span>
              <Toggle
                checked={Boolean(targetSheet.isPrivate)}
                onChange={(isPrivate) =>
                  setTargetSheet({ ...targetSheet, isPrivate })
                }
                label="Private target"
              />
            </div>

            <div className="flex items-center justify-between pt-4">
              {targetSheet._id ? (
                <button
                  type="button"
                  onClick={() => {
                    const id = targetSheet._id!;
                    setTargetSheet(null);
                    startTransition(async () => {
                      await deleteScorecardTarget(id);
                      showToast("Deleted");
                    });
                  }}
                  aria-label="Delete target"
                  className="p-2.5 r-pill surface cursor-pointer"
                >
                  <TrashIcon size={18} />
                </button>
              ) : (
                <span />
              )}
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setTargetSheet(null)}
                >
                  Cancel
                </Button>
                <Button type="submit">Save</Button>
              </div>
            </div>
          </form>
        )}
      </Sheet>

      {/* Rule Editor Sheet */}
      <Sheet
        open={Boolean(ruleSheet)}
        onClose={() => setRuleSheet(null)}
        title={ruleSheet?._id ? "Edit rule" : "Add rule"}
      >
        {ruleSheet && (
          <form onSubmit={handleSaveRule} className="space-y-4">
            <TextAreaField
              label="Principle"
              rows={3}
              value={ruleSheet.text || ""}
              onChange={(e) =>
                setRuleSheet({ ...ruleSheet, text: e.target.value })
              }
              required
            />
            <div className="flex items-center justify-between pt-2">
              {ruleSheet._id ? (
                <button
                  type="button"
                  onClick={() => {
                    const id = ruleSheet._id!;
                    setRuleSheet(null);
                    startTransition(async () => {
                      await deleteRule(id);
                      showToast("Deleted");
                    });
                  }}
                  aria-label="Delete rule"
                  className="p-2.5 r-pill surface cursor-pointer"
                >
                  <TrashIcon size={18} />
                </button>
              ) : (
                <span />
              )}
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setRuleSheet(null)}
                >
                  Cancel
                </Button>
                <Button type="submit">Save</Button>
              </div>
            </div>
          </form>
        )}
      </Sheet>

      {/* Quote Editor Sheet */}
      <Sheet
        open={Boolean(quoteSheet)}
        onClose={() => setQuoteSheet(null)}
        title={quoteSheet?._id ? "Edit quote" : "Add quote"}
      >
        {quoteSheet && (
          <form onSubmit={handleSaveQuote} className="space-y-4">
            <TextAreaField
              label="Quote"
              rows={3}
              value={quoteSheet.text || ""}
              onChange={(e) =>
                setQuoteSheet({ ...quoteSheet, text: e.target.value })
              }
              required
            />
            <Field
              label="Source (optional)"
              value={quoteSheet.source || ""}
              onChange={(e) =>
                setQuoteSheet({ ...quoteSheet, source: e.target.value })
              }
            />
            <Field
              label="Tags (comma separated)"
              value={quoteSheet.tagsText ?? ""}
              onChange={(e) =>
                setQuoteSheet({ ...quoteSheet, tagsText: e.target.value })
              }
            />
            <div className="flex items-center justify-between pt-2">
              <span className="text-body">Active in rotation</span>
              <Toggle
                checked={quoteSheet.active !== false}
                onChange={(active) => setQuoteSheet({ ...quoteSheet, active })}
                label="Active in rotation"
              />
            </div>
            <div className="flex items-center justify-between pt-4">
              {quoteSheet._id ? (
                <button
                  type="button"
                  onClick={() => {
                    const id = quoteSheet._id!;
                    setQuoteSheet(null);
                    startTransition(async () => {
                      await deleteQuote(id);
                      showToast("Deleted");
                    });
                  }}
                  aria-label="Delete quote"
                  className="p-2.5 r-pill surface cursor-pointer"
                >
                  <TrashIcon size={18} />
                </button>
              ) : (
                <span />
              )}
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setQuoteSheet(null)}
                >
                  Cancel
                </Button>
                <Button type="submit">Save</Button>
              </div>
            </div>
          </form>
        )}
      </Sheet>

      {/* Import JSON Sheet with Dry-Run Preview */}
      <Sheet
        open={importOpen}
        onClose={() => {
          setImportOpen(false);
          setDryRunSummary(null);
          setImportError(null);
        }}
        title="Import JSON dataset"
      >
        <div className="space-y-4">
          <TextAreaField
            label="Paste exported JSON"
            rows={7}
            value={importJsonText}
            onChange={(e) => {
              setImportJsonText(e.target.value);
              setDryRunSummary(null);
            }}
            placeholder='{"version": 1, "pillars": [...]}'
          />

          {importError && (
            <p className="text-caption" style={{ color: "var(--text-2)" }}>
              {importError}
            </p>
          )}

          {dryRunSummary && (
            <div className="r-sm surface p-4 space-y-2">
              <p className="text-caption" style={{ color: "var(--text-2)" }}>
                Dry-run preview (valid schema):
              </p>
              <div className="grid grid-cols-2 gap-1 text-caption tabular-nums">
                {Object.entries(dryRunSummary).map(([k, v]) => (
                  <div key={k} className="flex justify-between pr-4">
                    <span style={{ color: "var(--text-2)" }}>{k}</span>
                    <span>{v}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={handlePreviewImport}
              disabled={!importJsonText.trim()}
            >
              Preview dry-run
            </Button>
            {dryRunSummary && (
              <Button type="button" onClick={handleExecuteImport}>
                Confirm import
              </Button>
            )}
          </div>
        </div>
      </Sheet>

      <Toast message={toast} />
    </div>
  );
}

