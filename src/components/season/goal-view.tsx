"use client";

import React, { useOptimistic, useState, useTransition } from "react";
import Link from "next/link";
import {
  CheckCircle,
  ChevronLeftIcon,
  CommentIcon,
  PillarIcon,
  Ring,
} from "../svg/icons";
import {
  Button,
  MoodDots,
  ProgressLine,
  SegmentedControl,
  Toast,
} from "../ui/primitives";
import { addNote, toggleStep, updateGoalStatus } from "../../actions";

interface GoalStepItem {
  id: string;
  title: string;
  done: boolean;
  doneAt: string | null;
}

interface GoalCommentItem {
  _id: string;
  body: string;
  mood?: 1 | 2 | 3 | 4 | 5;
  date: string;
  createdAt: string;
}

const STATUS_OPTIONS: Array<{
  value: "not-started" | "in-progress" | "done" | "paused";
  label: string;
}> = [
  { value: "not-started", label: "Not started" },
  { value: "in-progress", label: "In progress" },
  { value: "done", label: "Done" },
  { value: "paused", label: "Paused" },
];

export function GoalView({
  pillar,
  goal,
  comments,
}: {
  pillar: { _id: string; slug: string; name: string; icon?: string } | null;
  goal: {
    _id: string;
    pillarId: string;
    title: string;
    description: string;
    kind: string;
    status: "not-started" | "in-progress" | "done" | "paused";
    targetDate: string;
    progress: number;
    steps: GoalStepItem[];
  };
  comments: GoalCommentItem[];
}) {
  const [, startTransition] = useTransition();
  const [status, setStatus] = useState(goal.status);
  const [commentBody, setCommentBody] = useState("");
  const [commentMood, setCommentMood] = useState<
    1 | 2 | 3 | 4 | 5 | undefined
  >(undefined);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  const [optimisticSteps, applyOptimisticStep] = useOptimistic(
    goal.steps,
    (state: GoalStepItem[], stepId: string) =>
      state.map((s) => (s.id === stepId ? { ...s, done: !s.done } : s))
  );

  const computedProgress =
    optimisticSteps.length > 0
      ? Math.round(
          (optimisticSteps.filter((s) => s.done).length /
            optimisticSteps.length) *
            100
        )
      : status === "done"
      ? 100
      : goal.progress;

  const handleStatusChange = (
    nextStatus: "not-started" | "in-progress" | "done" | "paused"
  ) => {
    setStatus(nextStatus);
    startTransition(async () => {
      const res = await updateGoalStatus(goal._id, nextStatus);
      if (res.ok) showToast(nextStatus === "done" ? "Done" : "Saved");
      else if (res.error) showToast(res.error);
    });
  };

  const handleToggleStep = (stepId: string) => {
    startTransition(async () => {
      applyOptimisticStep(stepId);
      const res = await toggleStep(goal._id, stepId);
      if (!res.ok && res.error) showToast(res.error);
    });
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentBody.trim()) return;
    const body = commentBody.trim();
    const mood = commentMood;
    setCommentBody("");
    setCommentMood(undefined);
    startTransition(async () => {
      const res = await addNote({
        targetType: "goal",
        targetId: goal._id,
        body,
        mood,
      });
      if (res.ok) showToast("Saved");
      else if (res.error) showToast(res.error);
    });
  };

  return (
    <div className="mx-auto w-full max-w-[720px] space-y-14 pb-24">
      {/* Header */}
      <header className="space-y-5 animate-page">
        <Link
          href={pillar ? `/pillar/${pillar.slug}` : "/season"}
          className="inline-flex items-center gap-2 text-caption pressable"
          style={{ color: "var(--text-2)" }}
        >
          <ChevronLeftIcon size={16} />
          {pillar && <PillarIcon name={pillar.icon || pillar.slug} size={16} />}
          <span>{pillar ? pillar.name : "Season"}</span>
        </Link>

        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-display">{goal.title}</h1>
            {goal.description && (
              <p
                className="text-body note-prose"
                style={{ color: "var(--text-2)" }}
              >
                {goal.description}
              </p>
            )}
          </div>
          <Ring percent={computedProgress} size={60} strokeWidth={4}>
            <span className="text-caption tabular-nums">
              {computedProgress}%
            </span>
          </Ring>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <SegmentedControl
            options={STATUS_OPTIONS}
            value={status}
            onChange={handleStatusChange}
            ariaLabel="Goal status"
          />

          {goal.targetDate && (
            <span
              className="text-caption tabular-nums"
              style={{ color: "var(--text-2)" }}
            >
              Target {goal.targetDate}
            </span>
          )}
        </div>

        <div className="space-y-2 pt-2">
          <ProgressLine percent={computedProgress} />
        </div>
      </header>

      {/* Checklist Steps */}
      {optimisticSteps.length > 0 && (
        <section aria-label="Goal steps" className="space-y-3">
          <h2 className="text-caption" style={{ color: "var(--text-2)" }}>
            Steps ({optimisticSteps.filter((s) => s.done).length}/
            {optimisticSteps.length})
          </h2>
          <ul className="space-y-2">
            {optimisticSteps.map((step, idx) => (
              <li
                key={step.id}
                className="animate-stagger"
                style={{ "--stagger": idx + 1 } as React.CSSProperties}
              >
                <button
                  type="button"
                  aria-pressed={step.done}
                  onClick={() => handleToggleStep(step.id)}
                  className="w-full min-h-[56px] px-5 py-3 r-sm interactive-row flex items-center gap-4 text-left cursor-pointer"
                >
                  <CheckCircle checked={step.done} />
                  <span
                    className={`text-body strike-animated ${
                      step.done ? "is-done" : ""
                    }`}
                    style={{
                      color: step.done ? "var(--text-2)" : "var(--text)",
                    }}
                  >
                    {step.title}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Comments Thread (Newest First) */}
      <section aria-label="Comments" className="space-y-4">
        <div
          className="flex items-center gap-2"
          style={{ color: "var(--text-2)" }}
        >
          <CommentIcon size={16} />
          <h2 className="text-caption">Comments</h2>
        </div>

        {comments.length === 0 ? (
          <p className="text-caption" style={{ color: "var(--text-3)" }}>
            No notes yet. Add a reflection below.
          </p>
        ) : (
          <ul className="space-y-3">
            {comments.map((c) => (
              <li
                key={c._id}
                className="r-sm surface p-5 space-y-2 animate-page"
              >
                <div className="flex items-center justify-between">
                  <span
                    className="text-caption tabular-nums"
                    style={{ color: "var(--text-2)" }}
                  >
                    {c.date}
                  </span>
                  <MoodDots value={c.mood} readonly />
                </div>
                <p className="text-body note-prose whitespace-pre-wrap">
                  {c.body}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Fixed Bottom Add-Comment Bar */}
      <div
        className="sticky bottom-20 md:bottom-6 z-20 r-md p-4 border"
        style={{
          backgroundColor: "color-mix(in srgb, var(--bg) 90%, transparent)",
          backdropFilter: "blur(16px)",
          borderColor: "var(--line)",
        }}
      >
        <form onSubmit={handleAddComment} className="space-y-3">
          <input
            type="text"
            value={commentBody}
            onChange={(e) => setCommentBody(e.target.value)}
            placeholder="Write a comment on this goal..."
            aria-label="Write a comment on this goal"
            maxLength={2000}
            className="w-full h-[44px] px-4 r-sm surface text-body placeholder:text-[var(--text-3)] border-0"
            style={{ color: "var(--text)" }}
          />
          <div className="flex items-center justify-between">
            <MoodDots value={commentMood} onChange={setCommentMood} />
            <Button type="submit" disabled={!commentBody.trim()}>
              Add note
            </Button>
          </div>
        </form>
      </div>

      <Toast message={toast} />
    </div>
  );
}
