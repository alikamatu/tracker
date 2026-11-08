"use client";

import React, { useEffect, useState } from "react";

export interface IconProps {
  size?: number;
  className?: string;
}

const baseSvgProps = (size: number, className?: string) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className,
  "aria-hidden": true as const,
});

/* ============================================================================
 * 1. PILLAR ICONS (24x24 grid, 1.5px stroke, round caps)
 * ========================================================================== */

export function PulseIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseSvgProps(size, className)}>
      <circle cx="12" cy="12" r="9" />
      <path
        d="M6.5 12h2.5l1.5-3.5 3 7 1.5-3.5h2.5"
        className="animate-svg-draw"
      />
    </svg>
  );
}

export function CrescentIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseSvgProps(size, className)}>
      <path
        d="M15.5 18.5A7.5 7.5 0 0 1 9.5 5.2a7.5 7.5 0 1 0 9.3 9.3 7.4 7.4 0 0 1-3.3 4z"
        className="animate-svg-draw"
      />
      <circle
        cx="16.5"
        cy="7.5"
        r="1.2"
        fill="currentColor"
        stroke="none"
        className="animate-subtle-pulse"
      />
    </svg>
  );
}

export function ArcsIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseSvgProps(size, className)}>
      <path d="M5 17a7 7 0 0 1 14 0" className="animate-svg-draw" />
      <path d="M7.5 13a4.5 4.5 0 0 1 9 0" className="animate-svg-draw" />
      <path d="M10 9a2 2 0 0 1 4 0" className="animate-svg-draw" />
    </svg>
  );
}

export function CubeIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseSvgProps(size, className)}>
      <path
        d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"
        className="animate-svg-draw"
      />
      <path d="M12 12l8-4.5" />
      <path d="M12 12v9" />
      <path d="M12 12L4 7.5" />
    </svg>
  );
}

export function SpeechIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseSvgProps(size, className)}>
      <path
        d="M6 18.5L4 20v-4.5A7.5 7.5 0 1 1 12 19H8.5"
        className="animate-svg-draw"
      />
      <circle cx="9.5" cy="11.5" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="12.5" cy="11.5" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="15.5" cy="11.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function CoinIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseSvgProps(size, className)}>
      <circle cx="12" cy="12" r="9" className="animate-svg-draw" />
      <circle cx="12" cy="12" r="4.2" />
    </svg>
  );
}

export function HorizonIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseSvgProps(size, className)}>
      <line x1="4" y1="16" x2="20" y2="16" className="animate-svg-draw" />
      <line x1="12" y1="5" x2="12" y2="16" className="animate-svg-draw" />
      <circle cx="12" cy="19" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function PillarIcon({
  name,
  size = 24,
  className,
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  switch (name?.toLowerCase()) {
    case "pulse":
    case "health":
      return <PulseIcon size={size} className={className} />;
    case "crescent":
    case "faith":
      return <CrescentIcon size={size} className={className} />;
    case "arcs":
    case "career":
      return <ArcsIcon size={size} className={className} />;
    case "cube":
    case "build":
      return <CubeIcon size={size} className={className} />;
    case "speech":
    case "communication":
      return <SpeechIcon size={size} className={className} />;
    case "coin":
    case "finance":
      return <CoinIcon size={size} className={className} />;
    case "horizon":
    case "character":
      return <HorizonIcon size={size} className={className} />;
    default:
      return <PulseIcon size={size} className={className} />;
  }
}

/* ============================================================================
 * 2. ARCHITECTURAL & GEOMETRIC SVG ILLUSTRATION MARKS
 * ========================================================================== */

/**
 * FoundationEmblemSvg: Geometric monochrome emblem for Login & Rail header.
 */
export function FoundationEmblemSvg({
  size = 56,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      stroke="currentColor"
      className={className}
      aria-hidden="true"
    >
      <circle
        cx="32"
        cy="32"
        r="28"
        strokeWidth="1"
        strokeDasharray="3 3"
        opacity="0.35"
        className="animate-slow-orbit"
      />
      <circle
        cx="32"
        cy="32"
        r="21"
        strokeWidth="1.25"
        className="animate-svg-draw"
      />
      <path
        d="M14 38h36"
        strokeWidth="1.25"
        strokeLinecap="round"
        className="animate-svg-draw"
      />
      <path
        d="M32 14v30"
        strokeWidth="1.25"
        strokeLinecap="round"
        className="animate-svg-draw"
      />
      <path
        d="M21 38a11 11 0 0 1 22 0"
        strokeWidth="1.25"
        opacity="0.6"
        className="animate-svg-draw"
      />
      <circle
        cx="32"
        cy="14"
        r="2"
        fill="currentColor"
        stroke="none"
        className="animate-subtle-pulse"
      />
    </svg>
  );
}

/**
 * TodaySunDialSvg: Astronomical horizon & daily progress SVG dial on Today header.
 */
export function TodaySunDialSvg({
  doneCount,
  totalCount,
  dayPercent,
}: {
  doneCount: number;
  totalCount: number;
  dayPercent: number;
}) {
  const ratio = totalCount > 0 ? Math.min(1, doneCount / totalCount) : 0;
  const [animRatio, setAnimRatio] = useState(0);

  useEffect(() => {
    const id = requestAnimationFrame(() => setAnimRatio(ratio));
    return () => cancelAnimationFrame(id);
  }, [ratio]);

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const dashoffset = circumference - animRatio * circumference;

  return (
    <div className="relative inline-flex items-center justify-center w-[124px] h-[124px] select-none">
      <svg
        width="124"
        height="124"
        viewBox="0 0 124 124"
        fill="none"
        aria-hidden="true"
      >
        {/* Outer tick ring */}
        <circle
          cx="62"
          cy="62"
          r="56"
          stroke="var(--line)"
          strokeWidth="1"
          strokeDasharray="2 6"
          className="animate-slow-orbit"
        />
        {/* Track circle */}
        <circle
          cx="62"
          cy="62"
          r={radius}
          stroke="var(--surface-2)"
          strokeWidth="3.5"
        />
        {/* Animated habit completion arc */}
        <circle
          cx="62"
          cy="62"
          r={radius}
          stroke="var(--accent)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashoffset}
          transform="rotate(-90 62 62)"
          style={{
            transition:
              "stroke-dashoffset 680ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
        {/* Inner horizon geometry */}
        <line
          x1="34"
          y1="72"
          x2="90"
          y2="72"
          stroke="var(--text-3)"
          strokeWidth="1"
          strokeLinecap="round"
          opacity="0.5"
        />
        <path
          d="M44 72a18 18 0 0 1 36 0"
          stroke="var(--text-2)"
          strokeWidth="1.2"
          strokeLinecap="round"
          className="animate-svg-draw"
        />
        <circle
          cx="62"
          cy="46"
          r="3"
          fill="var(--text)"
          className="animate-subtle-pulse"
        />
      </svg>
      <div className="absolute inset-x-0 bottom-5 text-center">
        <span
          className="text-[11px] tabular-nums"
          style={{ color: "var(--text-2)" }}
        >
          {doneCount}/{totalCount} today · {dayPercent}%
        </span>
      </div>
    </div>
  );
}

/**
 * QuoteMarkSvg: Minimalist hand-drawn curved quotation geometry mark.
 */
export function QuoteMarkSvg({ className = "" }: { className?: string }) {
  return (
    <svg
      width="32"
      height="24"
      viewBox="0 0 32 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M11 5C6.5 7.5 4 11.5 4 16a4 4 0 0 0 4 4 3.5 3.5 0 0 0 3.5-3.5A3.5 3.5 0 0 0 8 13c-.7 0-1.4.2-2 .5C6.5 10 8.5 7.2 11 5z"
        className="animate-svg-draw"
      />
      <path
        d="M25 5c-4.5 2.5-7 6.5-7 11a4 4 0 0 0 4 4 3.5 3.5 0 0 0 3.5-3.5A3.5 3.5 0 0 0 22 13c-.7 0-1.4.2-2 .5.5-3.5 2.5-6.3 5-8.5z"
        className="animate-svg-draw"
      />
    </svg>
  );
}

/**
 * PillarIllustrationSvg: Large 96x96 geometric SVG watermark illustration for each pillar.
 */
export function PillarIllustrationSvg({
  name,
  size = 88,
  className = "",
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  const key = name?.toLowerCase();
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="48" cy="48" r="42" strokeDasharray="2 5" opacity="0.3" />
      {key === "pulse" || key === "health" ? (
        <>
          <circle cx="48" cy="48" r="30" opacity="0.45" />
          <path
            d="M20 48h16l6-16 12 32 6-16h16"
            strokeWidth="1.6"
            className="animate-svg-draw"
          />
        </>
      ) : key === "crescent" || key === "faith" ? (
        <>
          <path
            d="M60 70A26 26 0 0 1 38 24a26 26 0 1 0 32 32 25 25 0 0 1-10 14z"
            strokeWidth="1.6"
            className="animate-svg-draw"
          />
          <circle cx="62" cy="30" r="3" fill="currentColor" stroke="none" />
          <circle cx="72" cy="42" r="1.5" fill="currentColor" stroke="none" />
        </>
      ) : key === "arcs" || key === "career" ? (
        <>
          <path
            d="M20 66a28 28 0 0 1 56 0"
            strokeWidth="1.6"
            className="animate-svg-draw"
          />
          <path
            d="M30 54a18 18 0 0 1 36 0"
            strokeWidth="1.6"
            className="animate-svg-draw"
          />
          <path
            d="M40 42a8 8 0 0 1 16 0"
            strokeWidth="1.6"
            className="animate-svg-draw"
          />
          <circle cx="48" cy="26" r="2.5" fill="currentColor" stroke="none" />
        </>
      ) : key === "cube" || key === "build" ? (
        <>
          <path
            d="M48 18l26 15v30L48 78 22 63V33l26-15z"
            strokeWidth="1.6"
            className="animate-svg-draw"
          />
          <path d="M48 48l26-15" opacity="0.6" />
          <path d="M48 48v30" opacity="0.6" />
          <path d="M48 48L22 33" opacity="0.6" />
        </>
      ) : key === "speech" || key === "communication" ? (
        <>
          <path
            d="M28 68l-6 8V56a26 26 0 1 1 26 16H36"
            strokeWidth="1.6"
            className="animate-svg-draw"
          />
          <line x1="36" y1="42" x2="60" y2="42" opacity="0.6" />
          <line x1="36" y1="50" x2="52" y2="50" opacity="0.6" />
        </>
      ) : key === "coin" || key === "finance" ? (
        <>
          <circle
            cx="48"
            cy="48"
            r="28"
            strokeWidth="1.6"
            className="animate-svg-draw"
          />
          <circle cx="48" cy="48" r="14" strokeWidth="1.4" />
          <line x1="48" y1="20" x2="48" y2="34" opacity="0.5" />
          <line x1="48" y1="62" x2="48" y2="76" opacity="0.5" />
        </>
      ) : (
        <>
          <line
            x1="20"
            y1="60"
            x2="76"
            y2="60"
            strokeWidth="1.6"
            className="animate-svg-draw"
          />
          <line
            x1="48"
            y1="22"
            x2="48"
            y2="60"
            strokeWidth="1.6"
            className="animate-svg-draw"
          />
          <path d="M32 60a16 16 0 0 1 32 0" opacity="0.5" />
          <circle cx="48" cy="70" r="3" fill="currentColor" stroke="none" />
        </>
      )}
    </svg>
  );
}

/**
 * EmptyCompassSvg: Minimalist geometric illustration for EmptyState.
 */
export function EmptyCompassSvg({ className = "" }: { className?: string }) {
  return (
    <svg
      width="56"
      height="56"
      viewBox="0 0 56 56"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="28" cy="28" r="22" strokeDasharray="3 4" opacity="0.45" />
      <circle cx="28" cy="28" r="14" className="animate-svg-draw" />
      <line x1="16" y1="28" x2="40" y2="28" opacity="0.4" />
      <line x1="28" y1="16" x2="28" y2="40" opacity="0.4" />
      <circle
        cx="28"
        cy="28"
        r="2.5"
        fill="currentColor"
        stroke="none"
        className="animate-subtle-pulse"
      />
    </svg>
  );
}

/* ============================================================================
 * 3. NAVIGATION & UI ICONS (24x24)
 * ========================================================================== */

export function TodayNavIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseSvgProps(size, className)}>
      <rect x="4" y="5" width="16" height="15" rx="4" />
      <line x1="8" y1="3.5" x2="8" y2="6.5" />
      <line x1="16" y1="3.5" x2="16" y2="6.5" />
      <circle cx="12" cy="13" r="2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function SeasonNavIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseSvgProps(size, className)}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5" strokeWidth="2" />
      <circle cx="12" cy="12" r="3.5" />
    </svg>
  );
}

export function WeekNavIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseSvgProps(size, className)}>
      <rect x="4" y="5" width="16" height="14" rx="3.5" />
      <line x1="8" y1="9.5" x2="16" y2="9.5" />
      <line x1="8" y1="14" x2="13" y2="14" />
    </svg>
  );
}

export function JournalNavIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseSvgProps(size, className)}>
      <path d="M6.5 4h11A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5v-11A2.5 2.5 0 0 1 6.5 4z" />
      <line x1="8.5" y1="9" x2="15.5" y2="9" />
      <line x1="8.5" y1="13" x2="15.5" y2="13" />
      <line x1="8.5" y1="17" x2="12" y2="17" />
    </svg>
  );
}

export function SettingsNavIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseSvgProps(size, className)}>
      <line x1="4" y1="7" x2="20" y2="7" />
      <circle cx="9" cy="7" r="2.2" fill="var(--bg)" />
      <line x1="4" y1="12" x2="20" y2="12" />
      <circle cx="15" cy="12" r="2.2" fill="var(--bg)" />
      <line x1="4" y1="17" x2="20" y2="17" />
      <circle cx="11" cy="17" r="2.2" fill="var(--bg)" />
    </svg>
  );
}

export function SearchIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseSvgProps(size, className)}>
      <circle cx="11" cy="11" r="6.5" />
      <line x1="16" y1="16" x2="20" y2="20" />
    </svg>
  );
}

export function DownloadIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseSvgProps(size, className)}>
      <path d="M12 4v11" />
      <path d="M8 11.5L12 15.5l4-4" />
      <path d="M5 19h14" />
    </svg>
  );
}

export function UploadIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseSvgProps(size, className)}>
      <path d="M12 15V4" />
      <path d="M8 8L12 4l4 4" />
      <path d="M5 19h14" />
    </svg>
  );
}

export function SparkIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseSvgProps(size, className)}>
      <path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3z" />
    </svg>
  );
}

export function ClockIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseSvgProps(size, className)}>
      <circle cx="12" cy="12" r="8.5" />
      <polyline points="12 7.5 12 12 15 14" />
    </svg>
  );
}

export function TargetIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseSvgProps(size, className)}>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function CommentIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseSvgProps(size, className)}>
      <path d="M20 14a3 3 0 0 1-3 3H8l-4 3V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v7z" />
    </svg>
  );
}

export function PlusIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseSvgProps(size, className)}>
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

export function MinusIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseSvgProps(size, className)}>
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

export function ChevronRightIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseSvgProps(size, className)}>
      <path d="M9.5 6.5L15 12l-5.5 5.5" />
    </svg>
  );
}

export function ChevronLeftIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseSvgProps(size, className)}>
      <path d="M14.5 6.5L9 12l5.5 5.5" />
    </svg>
  );
}

export function ChevronUpIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseSvgProps(size, className)}>
      <path d="M6.5 14.5L12 9l5.5 5.5" />
    </svg>
  );
}

export function ChevronDownIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseSvgProps(size, className)}>
      <path d="M6.5 9.5L12 15l5.5-5.5" />
    </svg>
  );
}

export function CloseIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseSvgProps(size, className)}>
      <line x1="6.5" y1="6.5" x2="17.5" y2="17.5" />
      <line x1="17.5" y1="6.5" x2="6.5" y2="17.5" />
    </svg>
  );
}

export function DragHandleIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseSvgProps(size, className)}>
      <line x1="6" y1="9" x2="18" y2="9" />
      <line x1="6" y1="15" x2="18" y2="15" />
    </svg>
  );
}

export function EyeIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseSvgProps(size, className)}>
      <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z" />
      <circle cx="12" cy="12" r="2.5" />
    </svg>
  );
}

export function EyeOffIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseSvgProps(size, className)}>
      <path d="M3.5 3.5l17 17" />
      <path d="M10.5 6.2A9.7 9.7 0 0 1 12 6c6 0 9.5 6 9.5 6a16.8 16.8 0 0 1-3.2 3.9" />
      <path d="M6.2 6.5A16.5 16.5 0 0 0 2.5 12s3.5 6 9.5 6a9.6 9.6 0 0 0 4.8-1.3" />
    </svg>
  );
}

export function TrashIcon({ size = 24, className }: IconProps) {
  return (
    <svg {...baseSvgProps(size, className)}>
      <path d="M5 7h14" />
      <path d="M9.5 7V5.5a1.5 1.5 0 0 1 1.5-1.5h2a1.5 1.5 0 0 1 1.5 1.5V7" />
      <path d="M7 7l.8 11.5a2 2 0 0 0 2 1.8h4.4a2 2 0 0 0 2-1.8L17 7" />
    </svg>
  );
}

/* ============================================================================
 * 4. ANIMATED CHECK CIRCLE, PROGRESS RING, AND STREAK MARK
 * ========================================================================== */

/**
 * CheckCircle: 24x24 circle with 1.5px stroke.
 * Completed: spring scale pop, expanding ripple ring, solid fill, and stroke-dashoffset check draw-in.
 */
export function CheckCircle({
  checked,
  partial = false,
  size = 24,
  className = "",
}: {
  checked: boolean;
  partial?: boolean;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={`shrink-0 overflow-visible ${
        checked ? "animate-check-pop" : ""
      } ${className}`}
      aria-hidden="true"
    >
      {checked && (
        <circle
          cx="12"
          cy="12"
          r="9.5"
          stroke="var(--accent)"
          strokeWidth="1.2"
          fill="none"
          className="animate-check-ripple"
        />
      )}
      <circle
        cx="12"
        cy="12"
        r="9.5"
        stroke={checked ? "var(--accent)" : "currentColor"}
        strokeWidth="1.5"
        fill={checked ? "var(--accent)" : "none"}
        style={{
          transition:
            "fill 240ms cubic-bezier(0.22, 1, 0.36, 1), stroke 240ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      />
      {partial && !checked && (
        <path d="M12 2.5a9.5 9.5 0 0 0 0 19V2.5z" fill="currentColor" />
      )}
      <path
        d="M8.2 12.3l2.5 2.5 5.2-5.4"
        stroke="var(--ink-inverse)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{
          strokeDasharray: 16,
          strokeDashoffset: checked ? 0 : 16,
          transition: "stroke-dashoffset 280ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      />
    </svg>
  );
}

/**
 * Circular Progress Ring:
 * Mounts at 0% and smoothly sweeps to `percent` on load and on change.
 */
export function Ring({
  percent,
  size = 44,
  strokeWidth = 4,
  children,
  className = "",
}: {
  percent: number;
  size?: number;
  strokeWidth?: number;
  children?: React.ReactNode;
  className?: string;
}) {
  const clamped = Math.min(100, Math.max(0, percent));
  const [animatedPercent, setAnimatedPercent] = useState(0);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setAnimatedPercent(clamped);
    });
    return () => cancelAnimationFrame(id);
  }, [clamped]);

  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashoffset = circumference - (animatedPercent / 100) * circumference;

  return (
    <div
      className={`relative inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--surface-2)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashoffset}
          style={{
            transition:
              "stroke-dashoffset 720ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
      </svg>
      {children && (
        <div className="absolute inset-0 flex items-center justify-center">
          {children}
        </div>
      )}
    </div>
  );
}

/**
 * StreakMark: SVG dot constellation per consecutive day (max 7 shown) + tabular number.
 */
export function StreakMark({
  streak,
  atRisk = false,
}: {
  streak: number;
  atRisk?: boolean;
}) {
  if (streak <= 0 && !atRisk) return null;
  const dots = Math.min(7, Math.max(0, streak));

  return (
    <div
      className="inline-flex items-center gap-2 text-caption"
      style={{ color: "var(--text-2)" }}
      title={
        atRisk
          ? "Yesterday was missed — tick today to keep momentum"
          : `${streak} day streak`
      }
    >
      {atRisk && streak === 0 && (
        <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
          <circle
            cx="5"
            cy="5"
            r="3.5"
            fill="none"
            stroke="var(--text-2)"
            strokeWidth="1.3"
            className="animate-subtle-pulse"
          />
        </svg>
      )}
      {dots > 0 && (
        <svg
          width={dots * 8}
          height="10"
          viewBox={`0 0 ${dots * 8} 10`}
          aria-hidden="true"
          className="overflow-visible"
        >
          {Array.from({ length: dots }).map((_, i) => (
            <circle
              key={i}
              cx={4 + i * 8}
              cy="5"
              r="2.6"
              fill="var(--text)"
            />
          ))}
        </svg>
      )}
      {streak > 0 && <span className="tabular-nums">{streak}</span>}
    </div>
  );
}
