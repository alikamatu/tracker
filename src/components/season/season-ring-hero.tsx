"use client";

import React, { useEffect, useState } from "react";
import { Ring } from "../svg/icons";

export function SeasonRingHero({ targetPercent }: { targetPercent: number }) {
  const [displayPercent, setDisplayPercent] = useState(0);

  useEffect(() => {
    if (targetPercent <= 0) {
      setDisplayPercent(0);
      return;
    }

    let frameId: number;
    const duration = 760;
    const start = performance.now();

    const step = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayPercent(Math.round(eased * targetPercent));
      if (t < 1) {
        frameId = requestAnimationFrame(step);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [targetPercent]);

  return (
    <div className="relative inline-flex items-center justify-center w-[240px] h-[240px]">
      {/* Outer Orbital SVG Geometry */}
      <svg
        width="240"
        height="240"
        viewBox="0 0 240 240"
        fill="none"
        className="absolute inset-0 animate-slow-orbit"
        aria-hidden="true"
      >
        <circle
          cx="120"
          cy="120"
          r="114"
          stroke="var(--line)"
          strokeWidth="1"
          strokeDasharray="3 9"
        />
        <circle cx="120" cy="6" r="2.5" fill="var(--text-3)" />
        <circle cx="120" cy="234" r="2.5" fill="var(--text-3)" />
      </svg>

      <Ring percent={targetPercent} size={200} strokeWidth={5}>
        <span className="text-display tabular-nums">{displayPercent}%</span>
      </Ring>
    </div>
  );
}
