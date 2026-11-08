"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import {
  CheckCircle,
  ChevronLeftIcon,
  ChevronRightIcon,
  PillarIcon,
  PillarIllustrationSvg,
  Ring,
  StreakMark,
} from "../svg/icons";
import {
  Button,
  EmptyState,
  MoodDots,
  ProgressLine,
  Toast,
} from "../ui/primitives";
import { addNote, toggleHabit } from "../../actions";

interface PillarGoalItem {
  _id: string;
  title: string;
  description: string;
  kind: string;
  status: string;
  targetDate: string;
  isPrivate: boolean;
  doneSteps: number;
  totalSteps: number;
  progress: number;
}

interface PillarHabitItem {
  _id: string;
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
  streak: number;
  weeklyDone: number;
  weeklyExpected: number;
  doneToday: boolean;
  valueToday: number;
}

interface PillarNoteItem {
  _id: string;
  body: string;
  mood?: 1 | 2 | 3 | 4 | 5;
  date: string;
}

export function PillarView({
  today,
  pillar,
  goals,
  habits,
  notes,
}: {
  today: string;
  pillar: {
    _id: string;
    slug: string;
    name: string;
    summary: string;
    icon: string;
    weight: number;
    progress: number;
  };
  goals: PillarGoalItem[];
  habits: PillarHabitItem[];
  notes: PillarNoteItem[];
}) {
  const [, startTransition] = useTransition();
  const [noteBody, setNoteBody] = useState("");
  const [noteMood, setNoteMood] = useState<1 | 2 | 3 | 4 | 5 | undefined>(
    undefined
  );
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  const handleToggleHabit = (habitId: string) => {
    startTransition(async () => {
      const res = await toggleHabit(habitId, today);
      if (!res.ok && res.error) showToast(res.error);
    });
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteBody.trim()) return;
    const body = noteBody.trim();
    const mood = noteMood;
    setNoteBody("");
    setNoteMood(undefined);
    startTransition(async () => {
      const res = await addNote({
        targetType: "pillar",
        targetId: pillar._id,
        date: today,
        body,
        mood,
      });
      if (res.ok) showToast("Saved");
      else if (res.error) showToast(res.error);
    });
  };

  return (
    <div className="mx-auto w-full max-w-[720px] space-y-16">
      {/* Header with Geometric SVG Illustration & Animated Ring */}
      <header className="relative overflow-hidden r-lg surface p-6 md:p-8 space-y-6 animate-page">
        <div
          className="pointer-events-none absolute -right-4 -bottom-4 opacity-10"
          style={{ color: "var(--text)" }}
        >
          <PillarIllustrationSvg name={pillar.icon} size={156} />
        </div>

        <Link
          href="/season"
          className="inline-flex items-center gap-1.5 text-caption pressable relative z-10"
          style={{ color: "var(--text-2)" }}
        >
          <ChevronLeftIcon size={16} />
          Season
        </Link>

        <div className="flex items-start justify-between gap-4 relative z-10">
          <div className="space-y-3">
            <div className="h-12 w-12 r-sm surface-2 flex items-center justify-center">
              <PillarIcon name={pillar.icon} size={26} />
            </div>
            <h1 className="text-display">{pillar.name}</h1>
            {pillar.summary && (
              <p className="text-body" style={{ color: "var(--text-2)" }}>
                {pillar.summary}
              </p>
            )}
          </div>
          <Ring percent={pillar.progress} size={64} strokeWidth={4}>
            <span className="text-caption tabular-nums">
              {pillar.progress}%
            </span>
          </Ring>
        </div>
      </header>

      {/* Goals */}
      <section aria-label="Goals" className="space-y-4">
        <h2 className="text-caption" style={{ color: "var(--text-2)" }}>
          Goals
        </h2>
        {goals.length === 0 ? (
          <EmptyState message="No goals in this pillar yet." />
        ) : (
          <ul className="space-y-3">
            {goals.map((goal, idx) => (
              <li
                key={goal._id}
                className="animate-stagger"
                style={{ "--stagger": idx + 1 } as React.CSSProperties}
              >
                <Link
                  href={`/goal/${goal._id}`}
                  className="block r-md interactive-row p-5 space-y-3 group"
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-headline">{goal.title}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className="text-caption tabular-nums"
                        style={{ color: "var(--text-2)" }}
                      >
                        {goal.totalSteps > 0
                          ? `${goal.doneSteps}/${goal.totalSteps}`
                          : `${goal.progress}%`}
                      </span>
                      <ChevronRightIcon
                        size={16}
                        className="transition-transform duration-300 group-hover:translate-x-1"
                      />
                    </div>
                  </div>
                  <ProgressLine percent={goal.progress} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Habits */}
      <section aria-label="Habits" className="space-y-4">
        <h2 className="text-caption" style={{ color: "var(--text-2)" }}>
          Habits
        </h2>
        {habits.length === 0 ? (
          <EmptyState message="No habits linked to this pillar." />
        ) : (
          <ul className="space-y-2.5">
            {habits.map((h, idx) => (
              <li
                key={h._id}
                className="animate-stagger"
                style={
                  { "--stagger": goals.length + idx + 2 } as React.CSSProperties
                }
              >
                <button
                  type="button"
                  aria-pressed={h.doneToday}
                  onClick={() => handleToggleHabit(h._id)}
                  className="w-full h-[64px] px-5 r-sm interactive-row flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <CheckCircle checked={h.doneToday} />
                    <div className="min-w-0">
                      <p
                        className={`text-body truncate strike-animated ${
                          h.doneToday ? "is-done" : ""
                        }`}
                      >
                        {h.title}
                      </p>
                      <p
                        className="text-caption tabular-nums"
                        style={{ color: "var(--text-2)" }}
                      >
                        This week: {h.weeklyDone}/{h.weeklyExpected}
                      </p>
                    </div>
                  </div>
                  <StreakMark streak={h.streak} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Notes */}
      <section aria-label="Pillar notes" className="space-y-4">
        <h2 className="text-caption" style={{ color: "var(--text-2)" }}>
          Notes
        </h2>
        <form onSubmit={handleAddNote} className="r-md surface p-4 space-y-3">
          <textarea
            rows={2}
            value={noteBody}
            onChange={(e) => setNoteBody(e.target.value)}
            placeholder={`Write a note on ${pillar.name}...`}
            aria-label={`Write a note on ${pillar.name}`}
            maxLength={2000}
            className="w-full bg-transparent border-0 resize-none text-body placeholder:text-[var(--text-3)] focus:outline-none note-prose"
            style={{ color: "var(--text)" }}
          />
          <div className="flex items-center justify-between pt-2 border-t border-[var(--line)]">
            <MoodDots value={noteMood} onChange={setNoteMood} />
            <Button type="submit" disabled={!noteBody.trim()}>
              Add note
            </Button>
          </div>
        </form>

        {notes.length > 0 && (
          <ul className="space-y-3">
            {notes.map((n) => (
              <li
                key={n._id}
                className="r-sm surface p-5 space-y-2 animate-page"
              >
                <div className="flex items-center justify-between">
                  <span
                    className="text-caption tabular-nums"
                    style={{ color: "var(--text-2)" }}
                  >
                    {n.date}
                  </span>
                  <MoodDots value={n.mood} readonly />
                </div>
                <p className="text-body note-prose whitespace-pre-wrap">
                  {n.body}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Toast message={toast} />
    </div>
  );
}
