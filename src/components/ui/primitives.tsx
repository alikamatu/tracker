"use client";

import React, { useEffect, useState } from "react";
import { CloseIcon, EmptyCompassSvg, MinusIcon, PlusIcon } from "../svg/icons";

/* Button: filled black pill, secondary surface pill, or text */
export function Button({
  variant = "primary",
  children,
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "text";
}) {
  const base =
    "inline-flex items-center justify-center gap-2 r-pill px-5 min-h-[44px] text-body pressable cursor-pointer select-none disabled:opacity-40 disabled:pointer-events-none";

  const styles =
    variant === "primary"
      ? {
          backgroundColor: "var(--text)",
          color: "var(--ink-inverse)",
        }
      : variant === "secondary"
      ? {
          backgroundColor: "var(--surface)",
          color: "var(--text)",
        }
      : {
          backgroundColor: "transparent",
          color: "var(--text-2)",
        };

  return (
    <button className={`${base} ${className}`} style={styles} {...props}>
      {children}
    </button>
  );
}

/* Field: borderless surface fill, r-sm, focus ring 2px text at 20% opacity */
export function Field({
  label,
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
}) {
  return (
    <label className="block w-full">
      {label && (
        <span
          className="block text-caption mb-1.5"
          style={{ color: "var(--text-2)" }}
        >
          {label}
        </span>
      )}
      <input
        className={`w-full min-h-[48px] px-4 r-sm surface text-body placeholder:text-[var(--text-3)] border-0 transition-colors ${className}`}
        style={{ color: "var(--text)" }}
        {...props}
      />
    </label>
  );
}

export function TextAreaField({
  label,
  className = "",
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
}) {
  return (
    <label className="block w-full">
      {label && (
        <span
          className="block text-caption mb-1.5"
          style={{ color: "var(--text-2)" }}
        >
          {label}
        </span>
      )}
      <textarea
        className={`w-full p-4 r-sm surface text-body placeholder:text-[var(--text-3)] border-0 resize-y transition-colors ${className}`}
        style={{ color: "var(--text)" }}
        {...props}
      />
    </label>
  );
}

/* ProgressLine: thin horizontal progress line (2px, rounded), sweeps from 0% on mount */
export function ProgressLine({
  percent,
  className = "",
}: {
  percent: number;
  className?: string;
}) {
  const clamped = Math.min(100, Math.max(0, percent));
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const id = requestAnimationFrame(() => setWidth(clamped));
    return () => cancelAnimationFrame(id);
  }, [clamped]);

  return (
    <div
      className={`w-full h-[2.5px] r-pill overflow-hidden ${className}`}
      style={{ backgroundColor: "var(--surface-2)" }}
    >
      <div
        className="h-full r-pill"
        style={{
          width: `${width}%`,
          backgroundColor: "var(--accent)",
          transition: "width 640ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      />
    </div>
  );
}

/* SegmentedControl: pill segmented status selector */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (next: T) => void;
  ariaLabel?: string;
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex flex-wrap p-1 r-pill surface gap-1"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className="px-4 min-h-[36px] r-pill text-caption pressable cursor-pointer"
            style={{
              backgroundColor: active ? "var(--text)" : "transparent",
              color: active ? "var(--ink-inverse)" : "var(--text-2)",
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/* Toggle: iOS-style monochrome switch */
export function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="relative inline-flex h-[30px] w-[50px] shrink-0 cursor-pointer items-center r-pill p-[3px] transition-colors duration-200"
      style={{
        backgroundColor: checked ? "var(--text)" : "var(--surface-2)",
      }}
    >
      <span
        className="inline-block h-[24px] w-[24px] r-pill transition-transform duration-200"
        style={{
          backgroundColor: checked ? "var(--ink-inverse)" : "var(--bg)",
          transform: checked ? "translateX(20px)" : "translateX(0px)",
        }}
      />
    </button>
  );
}

/* Stepper: numeric stepper control */
export function Stepper({
  value,
  onChange,
  step = 0.5,
  min = 0,
  max = 100,
  unit = "",
}: {
  value: number;
  onChange: (next: number) => void;
  step?: number;
  min?: number;
  max?: number;
  unit?: string;
}) {
  const dec = () => {
    const next = Math.max(min, Number((value - step).toFixed(2)));
    onChange(next);
  };
  const inc = () => {
    const next = Math.min(max, Number((value + step).toFixed(2)));
    onChange(next);
  };

  return (
    <div className="inline-flex items-center gap-3">
      <button
        type="button"
        onClick={dec}
        aria-label="Decrease value"
        className="h-11 w-11 r-pill surface-2 inline-flex items-center justify-center pressable cursor-pointer"
      >
        <MinusIcon size={18} />
      </button>
      <span className="min-w-[64px] text-center text-headline tabular-nums">
        {value}
        {unit ? ` ${unit}` : ""}
      </span>
      <button
        type="button"
        onClick={inc}
        aria-label="Increase value"
        className="h-11 w-11 r-pill surface-2 inline-flex items-center justify-center pressable cursor-pointer"
      >
        <PlusIcon size={18} />
      </button>
    </div>
  );
}

/* Chip: filter pill */
export function Chip({
  active,
  children,
  onClick,
}: {
  active?: boolean;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className="px-4 min-h-[38px] r-pill text-caption pressable cursor-pointer shrink-0"
      style={{
        backgroundColor: active ? "var(--text)" : "var(--surface)",
        color: active ? "var(--ink-inverse)" : "var(--text-2)",
      }}
    >
      {children}
    </button>
  );
}

/* EmptyState with hand-authored geometric SVG compass illustration */
export function EmptyState({
  message,
  actionLabel,
  onAction,
}: {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="r-md surface p-10 text-center flex flex-col items-center gap-4 animate-page">
      <div style={{ color: "var(--text-2)" }}>
        <EmptyCompassSvg />
      </div>
      <p className="text-body" style={{ color: "var(--text-2)" }}>
        {message}
      </p>
      {actionLabel && onAction && (
        <div className="mt-1">
          <Button variant="secondary" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}

/* Bottom Sheet: r-lg top corners, single soft shadow */
export function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center p-0 sm:p-6 animate-backdrop"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.35)" }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[560px] max-h-[88vh] overflow-y-auto rounded-t-[var(--r-lg)] sm:r-lg p-6 sm:p-8 animate-sheet"
        style={{
          backgroundColor: "var(--bg)",
          boxShadow: "var(--shadow-sheet)",
        }}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-title">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="h-11 w-11 r-pill surface inline-flex items-center justify-center pressable cursor-pointer"
          >
            <CloseIcon size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* Toast: small pill at bottom ("Saved") */
export function Toast({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-24 md:bottom-8 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 r-pill text-caption animate-sheet"
      style={{
        backgroundColor: "var(--text)",
        color: "var(--ink-inverse)",
        boxShadow: "var(--shadow-sheet)",
      }}
    >
      {message}
    </div>
  );
}

/* MoodDots: five small SVG dots (1..5) */
export function MoodDots({
  value,
  onChange,
  readonly = false,
}: {
  value?: number;
  onChange?: (mood: 1 | 2 | 3 | 4 | 5) => void;
  readonly?: boolean;
}) {
  if (readonly && !value) return null;
  return (
    <div
      className="inline-flex items-center gap-1.5"
      aria-label={value ? `Mood ${value} of 5` : "Select mood"}
    >
      {([1, 2, 3, 4, 5] as const).map((n) => {
        const filled = (value ?? 0) >= n;
        if (readonly) {
          return (
            <svg key={n} width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
              <circle
                cx="4"
                cy="4"
                r="3.2"
                fill={filled ? "var(--text)" : "var(--surface-2)"}
              />
            </svg>
          );
        }
        return (
          <button
            key={n}
            type="button"
            onClick={() => onChange?.(n)}
            aria-label={`Mood ${n}`}
            aria-pressed={value === n}
            className="p-1.5 cursor-pointer pressable"
          >
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
              <circle
                cx="5"
                cy="5"
                r="4"
                fill={filled ? "var(--text)" : "var(--surface-2)"}
                style={{
                  transition: "fill 200ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              />
            </svg>
          </button>
        );
      })}
    </div>
  );
}
