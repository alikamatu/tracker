"use client";

import React, { useState, useTransition } from "react";
import Link from "next/link";
import {
  CheckCircle,
  EyeIcon,
  EyeOffIcon,
  MinusIcon,
  PlusIcon,
  Ring,
  SparkIcon,
} from "../svg/icons";
import {
  Button,
  MoodDots,
  Sheet,
  TextAreaField,
  Toast,
  Toggle,
} from "../ui/primitives";
import { addNote, upsertScorecardEntry } from "../../actions";

interface ScorecardTargetRow {
  _id: string;
  label: string;
  unit: string;
  min?: number;
  max?: number;
  kind: "count" | "hours" | "boolean" | "text";
  isPrivate: boolean;
  value: number | boolean | string;
  met: boolean;
}

interface WeekHistoryDot {
  week: string;
  metCount: number;
  totalTargets: number;
  mostMet: boolean;
  isCurrent: boolean;
}

interface WeekReviewItem {
  _id: string;
  body: string;
  mood?: 1 | 2 | 3 | 4 | 5;
  createdAt: string;
}

export function WeekView({
  activeWeek,
  weekNumber,
  rangeLabel,
  targets,
  weekHistory,
  reviews,
  reviewPrompts,
  activeRule,
  hidePrivateOnDashboard,
}: {
  activeWeek: string;
  weekNumber: number;
  rangeLabel: string;
  targets: ScorecardTargetRow[];
  weekHistory: WeekHistoryDot[];
  reviews: WeekReviewItem[];
  reviewPrompts: string[];
  activeRule: string | null;
  hidePrivateOnDashboard: boolean;
}) {
  const [, startTransition] = useTransition();
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [reviewOpen, setReviewOpen] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [reviewMood, setReviewMood] = useState<
    1 | 2 | 3 | 4 | 5 | undefined
  >(undefined);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  const metCount = targets.filter((t) => t.met).length;
  const weekPercent =
    targets.length > 0 ? Math.round((metCount / targets.length) * 100) : 0;

  const handleUpdateEntry = (
    targetId: string,
    nextValue: number | boolean | string
  ) => {
    startTransition(async () => {
      const res = await upsertScorecardEntry(activeWeek, targetId, nextValue);
      if (res.ok) showToast("Saved");
      else if (res.error) showToast(res.error);
    });
  };

  const handleSaveReview = (e: React.FormEvent) => {
    e.preventDefault();
    const sections: string[] = [];
    reviewPrompts.forEach((prompt, idx) => {
      const ans = (answers[idx] || "").trim();
      if (ans) {
        sections.push(`${prompt}\n${ans}`);
      }
    });
    const combined = sections.join("\n\n").trim();
    if (!combined) return;

    setReviewOpen(false);
    setAnswers({});
    const moodToSave = reviewMood;
    setReviewMood(undefined);

    startTransition(async () => {
      const res = await addNote({
        targetType: "week",
        week: activeWeek,
        body: combined,
        mood: moodToSave,
      });
      if (res.ok) showToast("Review saved");
      else if (res.error) showToast(res.error);
    });
  };

  const formatTargetCaption = (t: ScorecardTargetRow) => {
    if (t.kind === "boolean") return "Weekly check";
    if (t.min !== undefined && t.max !== undefined) {
      return `Target ${t.min}–${t.max}${t.unit ? ` ${t.unit}` : ""}`;
    }
    if (t.min !== undefined) {
      return `Target ${t.min}${t.unit ? ` ${t.unit}` : ""}`;
    }
    return t.unit || "";
  };

  return (
    <div className="mx-auto w-full max-w-[720px] space-y-16">
      {/* Header with Animated Weekly Ring */}
      <header className="flex flex-wrap items-center justify-between gap-6 animate-page">
        <div className="space-y-2">
          <h1 className="text-display tabular-nums">Week {weekNumber}</h1>
          <p
            className="text-caption tabular-nums"
            style={{ color: "var(--text-2)" }}
          >
            {rangeLabel} · {metCount} of {targets.length} targets met
          </p>
        </div>

        <div className="flex items-center gap-4">
          <Ring percent={weekPercent} size={56} strokeWidth={4}>
            <span className="text-caption tabular-nums">{weekPercent}%</span>
          </Ring>
          <Button onClick={() => setReviewOpen(true)}>Review</Button>
        </div>
      </header>

      {/* Previous 12 Weeks Connected SVG Timeline */}
      <section
        aria-label="Previous 12 weeks"
        className="r-md surface p-5 space-y-3 animate-stagger"
        style={{ "--stagger": 1 } as React.CSSProperties}
      >
        <p className="text-caption" style={{ color: "var(--text-2)" }}>
          Past 12 weeks
        </p>
        <div className="flex items-center justify-between gap-2 overflow-x-auto py-1">
          {weekHistory.map((item) => {
            const wkNum = Number(item.week.split("-W")[1] || 1);
            return (
              <Link
                key={item.week}
                href={`/week?w=${item.week}`}
                title={`${item.week}: ${item.metCount}/${item.totalTargets} met`}
                aria-label={`Week ${wkNum}`}
                className="flex flex-col items-center gap-2 p-1.5 pressable"
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 22 22"
                  aria-hidden="true"
                >
                  {item.isCurrent && (
                    <circle
                      cx="11"
                      cy="11"
                      r="10"
                      fill="none"
                      stroke="var(--text)"
                      strokeWidth="1"
                      strokeDasharray="2 2"
                      className="animate-slow-orbit"
                    />
                  )}
                  <circle
                    cx="11"
                    cy="11"
                    r="6.5"
                    fill={item.mostMet ? "var(--text)" : "transparent"}
                    stroke={
                      item.isCurrent ? "var(--text)" : "var(--text-3)"
                    }
                    strokeWidth={item.isCurrent ? "1.8" : "1.4"}
                  />
                </svg>
                <span
                  className="text-[11px] tabular-nums"
                  style={{
                    color: item.isCurrent ? "var(--text)" : "var(--text-3)",
                    fontWeight: item.isCurrent ? 600 : 400,
                  }}
                >
                  W{wkNum}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Weekly Scorecard List Rows */}
      <section aria-label="Scorecard" className="space-y-3">
        <ul className="space-y-2.5">
          {targets.map((t, idx) => {
            const masked =
              t.isPrivate &&
              hidePrivateOnDashboard &&
              !revealedIds[t._id];
            const numVal = typeof t.value === "number" ? t.value : 0;
            const step = t.kind === "hours" ? 0.5 : 1;

            return (
              <li
                key={t._id}
                style={{ "--stagger": idx + 2 } as React.CSSProperties}
                className="min-h-[68px] px-5 py-3 r-sm surface flex items-center justify-between gap-4 animate-stagger"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <CheckCircle checked={t.met} size={22} />

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-body truncate">
                        {masked ? "Private" : t.label}
                      </p>
                      {t.isPrivate && hidePrivateOnDashboard && (
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedIds((p) => ({
                              ...p,
                              [t._id]: !p[t._id],
                            }))
                          }
                          aria-label={masked ? "Reveal target" : "Hide target"}
                          className="p-1 cursor-pointer"
                          style={{ color: "var(--text-3)" }}
                        >
                          {masked ? (
                            <EyeIcon size={16} />
                          ) : (
                            <EyeOffIcon size={16} />
                          )}
                        </button>
                      )}
                    </div>
                    <p
                      className="text-caption tabular-nums"
                      style={{ color: "var(--text-2)" }}
                    >
                      {formatTargetCaption(t)}
                    </p>
                  </div>
                </div>

                {/* Control */}
                <div className="shrink-0 flex items-center gap-2">
                  {t.kind === "boolean" ? (
                    <Toggle
                      checked={Boolean(t.value)}
                      onChange={(next) => handleUpdateEntry(t._id, next)}
                      label={t.label}
                    />
                  ) : t.kind === "count" || t.kind === "hours" ? (
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={`Decrease ${t.label}`}
                        onClick={() =>
                          handleUpdateEntry(
                            t._id,
                            Math.max(0, Number((numVal - step).toFixed(2)))
                          )
                        }
                        className="h-9 w-9 r-pill surface-2 inline-flex items-center justify-center pressable cursor-pointer"
                      >
                        <MinusIcon size={16} />
                      </button>
                      <span className="min-w-[56px] text-center text-body tabular-nums">
                        {numVal}
                        {t.unit ? ` ${t.unit}` : ""}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase ${t.label}`}
                        onClick={() =>
                          handleUpdateEntry(
                            t._id,
                            Number((numVal + step).toFixed(2))
                          )
                        }
                        className="h-9 w-9 r-pill surface-2 inline-flex items-center justify-center pressable cursor-pointer"
                      >
                        <PlusIcon size={16} />
                      </button>
                    </div>
                  ) : (
                    <input
                      type="text"
                      defaultValue={String(t.value || "")}
                      onBlur={(e) => handleUpdateEntry(t._id, e.target.value)}
                      placeholder="Log..."
                      className="h-9 px-3 r-xs surface-2 text-caption w-32"
                    />
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Rotating Rule */}
      {activeRule && (
        <section
          className="r-md surface p-6 space-y-2 animate-stagger"
          style={{ "--stagger": targets.length + 2 } as React.CSSProperties}
        >
          <div
            className="inline-flex items-center gap-2 text-caption"
            style={{ color: "var(--text-2)" }}
          >
            <SparkIcon size={15} />
            <span>Principle</span>
          </div>
          <p className="text-title">{activeRule}</p>
        </section>
      )}

      {/* Logged Sunday Reviews for this week */}
      {reviews.length > 0 && (
        <section aria-label="Sunday review notes" className="space-y-3">
          <h2 className="text-caption" style={{ color: "var(--text-2)" }}>
            Sunday review
          </h2>
          {reviews.map((rev) => (
            <div
              key={rev._id}
              className="r-md surface p-6 space-y-3 animate-page"
            >
              <div className="flex items-center justify-between">
                <span
                  className="text-caption"
                  style={{ color: "var(--text-2)" }}
                >
                  {activeWeek}
                </span>
                <MoodDots value={rev.mood} readonly />
              </div>
              <p className="text-body note-prose whitespace-pre-wrap">
                {rev.body}
              </p>
            </div>
          ))}
        </section>
      )}

      {/* Sunday Review Sheet */}
      <Sheet
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        title={`Week ${weekNumber} review`}
      >
        <form onSubmit={handleSaveReview} className="space-y-5">
          {reviewPrompts.map((prompt, idx) => (
            <TextAreaField
              key={idx}
              label={prompt}
              rows={3}
              value={answers[idx] || ""}
              onChange={(e) =>
                setAnswers((prev) => ({ ...prev, [idx]: e.target.value }))
              }
              placeholder="Write plainly..."
            />
          ))}

          <div className="flex items-center justify-between pt-2">
            <MoodDots value={reviewMood} onChange={setReviewMood} />
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setReviewOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Save review</Button>
            </div>
          </div>
        </form>
      </Sheet>

      <Toast message={toast} />
    </div>
  );
}
