"use client";

import React, { useOptimistic, useState, useTransition } from "react";
import Link from "next/link";
import {
  CheckCircle,
  ChevronRightIcon,
  CommentIcon,
  EyeIcon,
  EyeOffIcon,
  PillarIcon,
  QuoteMarkSvg,
  StreakMark,
  TargetIcon,
  TodaySunDialSvg,
} from "../svg/icons";
import {
  Button,
  EmptyState,
  MoodDots,
  Sheet,
  Stepper,
  Toast,
} from "../ui/primitives";
import {
  addNote,
  setHabitValue,
  toggleHabit,
  toggleStep,
} from "../../actions";

interface TodayHabit {
  _id: string;
  pillarId: string;
  pillarName: string;
  pillarIcon?: string;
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
  done: boolean;
  value: number;
  streak: number;
  atRisk: boolean;
  weeklyDone: number;
  weeklyExpected: number;
}

interface DueStep {
  goalId: string;
  goalTitle: string;
  pillarName: string;
  pillarIcon?: string;
  stepId: string;
  stepTitle: string;
  done: boolean;
  isPrivate: boolean;
}

interface DayNote {
  _id: string;
  body: string;
  mood?: 1 | 2 | 3 | 4 | 5;
  createdAt: string;
}

export function TodayView({
  today,
  weekday,
  dayNumber,
  monthYear,
  dayIndex,
  totalDays,
  quote,
  initialHabits,
  initialDueSteps,
  initialDayNotes,
  hidePrivateOnDashboard,
}: {
  today: string;
  weekday: string;
  dayNumber: string;
  monthYear: string;
  dayIndex: number;
  totalDays: number;
  quote: { _id: string; text: string; source?: string } | null;
  initialHabits: TodayHabit[];
  initialDueSteps: DueStep[];
  initialDayNotes: DayNote[];
  hidePrivateOnDashboard: boolean;
}) {
  const [, startTransition] = useTransition();
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [activeValueHabit, setActiveValueHabit] = useState<TodayHabit | null>(
    null
  );
  const [stepperVal, setStepperVal] = useState<number>(0);

  const [noteFocused, setNoteFocused] = useState(false);
  const [noteBody, setNoteBody] = useState("");
  const [noteMood, setNoteMood] = useState<1 | 2 | 3 | 4 | 5 | undefined>(
    undefined
  );
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  const [optimisticHabits, applyOptimisticHabit] = useOptimistic(
    initialHabits,
    (
      state: TodayHabit[],
      update: { id: string; done: boolean; value?: number }
    ) =>
      state.map((h) => {
        if (h._id !== update.id) return h;
        const delta = update.done === h.done ? 0 : update.done ? 1 : -1;
        return {
          ...h,
          done: update.done,
          value: update.value ?? h.value,
          streak: Math.max(0, h.streak + delta),
        };
      })
  );

  const [optimisticSteps, applyOptimisticStep] = useOptimistic(
    initialDueSteps,
    (state: DueStep[], stepId: string) =>
      state.map((s) => (s.stepId === stepId ? { ...s, done: !s.done } : s))
  );

  const doneHabitsCount = optimisticHabits.filter((h) => h.done).length;
  const dayCompletionPercent =
    optimisticHabits.length > 0
      ? Math.round((doneHabitsCount / optimisticHabits.length) * 100)
      : 0;

  const handleHabitRowClick = (habit: TodayHabit) => {
    if (habit.target && habit.target.unit) {
      setActiveValueHabit(habit);
      setStepperVal(habit.value || habit.target.min || 1);
      return;
    }

    const nextDone = !habit.done;
    startTransition(async () => {
      applyOptimisticHabit({ id: habit._id, done: nextDone });
      const res = await toggleHabit(habit._id, today);
      if (!res.ok && res.error) {
        showToast(res.error);
      }
    });
  };

  const handleSaveHabitValue = () => {
    if (!activeValueHabit) return;
    const habit = activeValueHabit;
    const min = habit.target?.min ?? 1;
    const nextDone = stepperVal >= min && stepperVal > 0;
    setActiveValueHabit(null);

    startTransition(async () => {
      applyOptimisticHabit({
        id: habit._id,
        done: nextDone,
        value: stepperVal,
      });
      const res = await setHabitValue(habit._id, today, stepperVal);
      if (res.ok) {
        showToast("Saved");
      } else if (res.error) {
        showToast(res.error);
      }
    });
  };

  const handleStepToggle = (step: DueStep) => {
    startTransition(async () => {
      applyOptimisticStep(step.stepId);
      const res = await toggleStep(step.goalId, step.stepId);
      if (!res.ok && res.error) {
        showToast(res.error);
      }
    });
  };

  const handleSaveDayNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteBody.trim()) return;
    const bodyToSave = noteBody.trim();
    const moodToSave = noteMood;
    setNoteBody("");
    setNoteMood(undefined);
    setNoteFocused(false);

    startTransition(async () => {
      const res = await addNote({
        targetType: "day",
        date: today,
        body: bodyToSave,
        mood: moodToSave,
      });
      if (res.ok) {
        showToast("Saved");
      } else if (res.error) {
        showToast(res.error);
      }
    });
  };

  const toggleReveal = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="mx-auto w-full max-w-[720px] space-y-16 md:space-y-20">
      {/* Date Hero Section with Astronomical Day Dial SVG */}
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div className="space-y-2">
          <p className="text-title animate-page" style={{ color: "var(--text-2)" }}>
            {weekday}
          </p>
          <h1 className="text-hero animate-hero-fade select-none">{dayNumber}</h1>
          <p
            className="text-caption pt-2 tabular-nums animate-page"
            style={{ color: "var(--text-2)" }}
          >
            {monthYear} · Day {dayIndex} of {totalDays}
          </p>
        </div>

        <div className="animate-page">
          <TodaySunDialSvg
            doneCount={doneHabitsCount}
            totalCount={optimisticHabits.length}
            dayPercent={dayCompletionPercent}
          />
        </div>
      </header>

      {/* Daily Motivation Quote with Custom SVG Quotation Geometry */}
      {quote && (
        <section
          aria-label="Daily motivation"
          className="space-y-3 animate-stagger"
          style={{ "--stagger": 1 } as React.CSSProperties}
        >
          <div style={{ color: "var(--text-3)" }}>
            <QuoteMarkSvg />
          </div>
          <blockquote className="text-display line-clamp-3">
            {quote.text}
          </blockquote>
          {quote.source && (
            <p className="text-caption" style={{ color: "var(--text-2)" }}>
              — {quote.source}
            </p>
          )}
        </section>
      )}

      {/* Today's Habits */}
      <section aria-label="Today's habits" className="space-y-3">
        {optimisticHabits.length === 0 ? (
          <EmptyState message="Nothing scheduled. Add a habit in Settings." />
        ) : (
          <ul className="space-y-2.5">
            {optimisticHabits.map((habit, idx) => {
              const masked =
                habit.isPrivate &&
                hidePrivateOnDashboard &&
                !revealedIds[habit._id];
              const isPartial =
                Boolean(habit.target) && habit.value > 0 && !habit.done;

              return (
                <li
                  key={habit._id}
                  className="animate-stagger"
                  style={{ "--stagger": idx + 2 } as React.CSSProperties}
                >
                  <div
                    role="button"
                    tabIndex={0}
                    aria-pressed={habit.done}
                    onClick={() => handleHabitRowClick(habit)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleHabitRowClick(habit);
                      }
                    }}
                    className="h-[64px] px-5 r-sm interactive-row flex items-center justify-between gap-4 cursor-pointer select-none"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <CheckCircle checked={habit.done} partial={isPartial} />

                      {/* Pillar SVG Badge */}
                      <span
                        className="h-8 w-8 r-xs surface-2 inline-flex items-center justify-center shrink-0"
                        style={{ color: "var(--text-2)" }}
                        title={habit.pillarName}
                      >
                        <PillarIcon
                          name={habit.pillarIcon || "pulse"}
                          size={16}
                        />
                      </span>

                      <div className="flex items-center gap-2.5 min-w-0">
                        {masked ? (
                          <span
                            className="inline-flex items-center gap-2 text-body"
                            style={{ color: "var(--text-2)" }}
                          >
                            <span
                              className="inline-block h-2 w-2 rounded-full"
                              style={{ backgroundColor: "var(--text-3)" }}
                            />
                            Private
                          </span>
                        ) : (
                          <span
                            className={`text-body truncate strike-animated ${
                              habit.done ? "is-done" : ""
                            }`}
                            style={{
                              color: habit.done
                                ? "var(--text-2)"
                                : "var(--text)",
                            }}
                          >
                            {habit.title}
                          </span>
                        )}

                        {habit.target && (
                          <span
                            className="text-caption tabular-nums shrink-0 px-2.5 py-0.5 r-pill surface-2"
                            style={{ color: "var(--text-2)" }}
                          >
                            {habit.value} / {habit.target.min ?? 1}{" "}
                            {habit.target.unit}
                          </span>
                        )}

                        {habit.cadence.type === "weekly-count" &&
                          !habit.target && (
                            <span
                              className="text-caption tabular-nums shrink-0"
                              style={{ color: "var(--text-2)" }}
                            >
                              {habit.weeklyDone}/{habit.weeklyExpected} wk
                            </span>
                          )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {habit.isPrivate && hidePrivateOnDashboard && (
                        <button
                          type="button"
                          onClick={(e) => toggleReveal(habit._id, e)}
                          aria-label={
                            masked
                              ? "Reveal private habit"
                              : "Hide private habit"
                          }
                          className="p-2 r-pill hover:opacity-75 cursor-pointer"
                          style={{ color: "var(--text-3)" }}
                        >
                          {masked ? (
                            <EyeIcon size={18} />
                          ) : (
                            <EyeOffIcon size={18} />
                          )}
                        </button>
                      )}
                      <StreakMark
                        streak={habit.streak}
                        atRisk={habit.atRisk}
                      />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Goal steps due this week (max 3) */}
      {optimisticSteps.length > 0 && (
        <section
          aria-label="Next goal steps"
          className="space-y-3 animate-stagger"
          style={
            {
              "--stagger": optimisticHabits.length + 3,
            } as React.CSSProperties
          }
        >
          <div className="flex items-center gap-2" style={{ color: "var(--text-2)" }}>
            <TargetIcon size={16} />
            <h2 className="text-caption">Next steps in focus</h2>
          </div>
          <ul className="space-y-2.5">
            {optimisticSteps.map((step) => {
              const masked =
                step.isPrivate &&
                hidePrivateOnDashboard &&
                !revealedIds[step.stepId];
              return (
                <li key={`${step.goalId}-${step.stepId}`}>
                  <div className="h-[64px] px-5 r-sm interactive-row flex items-center justify-between gap-4">
                    <button
                      type="button"
                      aria-pressed={step.done}
                      onClick={() => handleStepToggle(step)}
                      className="flex items-center gap-3.5 min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <CheckCircle checked={step.done} />
                      <span
                        className="h-8 w-8 r-xs surface-2 inline-flex items-center justify-center shrink-0"
                        style={{ color: "var(--text-2)" }}
                      >
                        <PillarIcon
                          name={step.pillarIcon || "arcs"}
                          size={16}
                        />
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`text-body truncate strike-animated ${
                            step.done ? "is-done" : ""
                          }`}
                        >
                          {masked ? "Private step" : step.stepTitle}
                        </p>
                        <p
                          className="text-caption truncate"
                          style={{ color: "var(--text-2)" }}
                        >
                          {masked ? "Private" : step.goalTitle}
                        </p>
                      </div>
                    </button>
                    <Link
                      href={`/goal/${step.goalId}`}
                      className="inline-flex items-center gap-1 text-caption px-3 py-1.5 r-pill surface-2 shrink-0 pressable"
                      style={{ color: "var(--text-2)" }}
                    >
                      Open
                      <ChevronRightIcon size={14} />
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* One-line Day Note Field */}
      <section
        aria-label="Daily reflection"
        className="space-y-4 animate-stagger"
        style={
          {
            "--stagger": optimisticHabits.length + 5,
          } as React.CSSProperties
        }
      >
        <form onSubmit={handleSaveDayNote} className="r-md surface p-4 space-y-4">
          <div className="flex items-start gap-3">
            <span className="mt-1 shrink-0" style={{ color: "var(--text-3)" }}>
              <CommentIcon size={18} />
            </span>
            <textarea
              rows={noteFocused || noteBody ? 3 : 1}
              value={noteBody}
              onFocus={() => setNoteFocused(true)}
              onChange={(e) => setNoteBody(e.target.value)}
              placeholder="A line about today"
              aria-label="A line about today"
              maxLength={2000}
              className="w-full bg-transparent border-0 resize-none text-body placeholder:text-[var(--text-3)] focus:outline-none note-prose"
              style={{ color: "var(--text)" }}
            />
          </div>
          {(noteFocused || noteBody.trim().length > 0) && (
            <div className="flex items-center justify-between pt-2 border-t border-[var(--line)] animate-page">
              <MoodDots value={noteMood} onChange={setNoteMood} />
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="text"
                  onClick={() => {
                    setNoteFocused(false);
                    setNoteBody("");
                    setNoteMood(undefined);
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={!noteBody.trim()}>
                  Add note
                </Button>
              </div>
            </div>
          )}
        </form>

        {initialDayNotes.length > 0 && (
          <ul className="space-y-3 pt-2">
            {initialDayNotes.map((n) => (
              <li
                key={n._id}
                className="r-sm surface px-5 py-4 flex items-start justify-between gap-4 animate-page"
              >
                <p className="text-body note-prose whitespace-pre-wrap">
                  {n.body}
                </p>
                <MoodDots value={n.mood} readonly />
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Value Habit Stepper Sheet */}
      <Sheet
        open={Boolean(activeValueHabit)}
        onClose={() => setActiveValueHabit(null)}
        title={activeValueHabit?.title ?? "Log progress"}
      >
        {activeValueHabit && (
          <div className="space-y-8">
            <div className="flex flex-col items-center justify-center py-4 gap-3">
              <Stepper
                value={stepperVal}
                onChange={setStepperVal}
                step={0.5}
                min={0}
                max={24}
                unit={activeValueHabit.target?.unit ?? ""}
              />
              {activeValueHabit.target?.min && (
                <p className="text-caption" style={{ color: "var(--text-2)" }}>
                  Daily target: {activeValueHabit.target.min}
                  {activeValueHabit.target.max
                    ? `–${activeValueHabit.target.max}`
                    : ""}{" "}
                  {activeValueHabit.target.unit}
                </p>
              )}
            </div>
            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setActiveValueHabit(null)}
              >
                Cancel
              </Button>
              <Button type="button" onClick={handleSaveHabitValue}>
                Save
              </Button>
            </div>
          </div>
        )}
      </Sheet>

      <Toast message={toast} />
    </div>
  );
}
