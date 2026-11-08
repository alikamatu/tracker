import React from "react";
import Link from "next/link";
import { getSeasonPageData } from "../../../lib/queries";
import {
  ChevronRightIcon,
  ClockIcon,
  PillarIcon,
  PillarIllustrationSvg,
  Ring,
  SparkIcon,
} from "../../../components/svg/icons";
import { SeasonRingHero } from "../../../components/season/season-ring-hero";

export const dynamic = "force-dynamic";

export default async function SeasonPage() {
  const { settings, season, stats, pillars, activeRule } =
    await getSeasonPageData();

  return (
    <div className="mx-auto w-full max-w-[960px] space-y-16 md:space-y-24">
      {/* Top: Overall Progress Ring (200px) with Orbital SVG */}
      <header className="flex flex-col items-center text-center space-y-6 animate-page">
        <p className="text-caption" style={{ color: "var(--text-2)" }}>
          {season.name}
        </p>

        <SeasonRingHero targetPercent={stats.progressPercent} />

        <div className="space-y-1 tabular-nums">
          <p className="text-body" style={{ color: "var(--text-2)" }}>
            Time elapsed {stats.elapsedPercent}%
          </p>
          <p className="text-body" style={{ color: "var(--text-2)" }}>
            Progress {stats.progressPercent}%
          </p>
        </div>

        {season.mission && (
          <p
            className="text-body max-w-[58ch] pt-2"
            style={{ color: "var(--text-2)" }}
          >
            {season.mission}
          </p>
        )}
      </header>

      {/* Grid of Pillar Cards (2 columns desktop, 1 mobile) with SVG Watermarks */}
      <section
        aria-label="Pillars"
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        {pillars.map((pillar, idx) => {
          const masked =
            pillar.isPrivate && settings.privacy.hidePrivateOnDashboard;
          return (
            <Link
              key={pillar._id}
              href={`/pillar/${pillar.slug}`}
              style={{ "--stagger": idx + 1 } as React.CSSProperties}
              className="relative overflow-hidden r-md interactive-row p-6 flex items-start justify-between gap-4 animate-stagger group"
            >
              {/* Subtle Geometric SVG Watermark Illustration */}
              <div
                className="pointer-events-none absolute -right-4 -bottom-4 opacity-[0.07] transition-transform duration-500 group-hover:scale-110"
                style={{ color: "var(--text)" }}
              >
                <PillarIllustrationSvg name={pillar.icon} size={120} />
              </div>

              <div className="space-y-3 min-w-0 relative z-10">
                <div className="h-10 w-10 r-xs surface-2 flex items-center justify-center">
                  <PillarIcon name={pillar.icon} size={22} />
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <h2 className="text-headline">
                      {masked ? "Private pillar" : pillar.name}
                    </h2>
                    <ChevronRightIcon
                      size={16}
                      className="opacity-40 transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </div>
                  <p
                    className="text-caption line-clamp-2"
                    style={{ color: "var(--text-2)" }}
                  >
                    {masked ? "Open to view details" : pillar.summary}
                  </p>
                </div>
              </div>

              <div className="shrink-0 flex flex-col items-end gap-2 relative z-10">
                <Ring percent={pillar.progress} size={48} strokeWidth={3.5}>
                  <span className="text-[11px] tabular-nums">
                    {pillar.progress}%
                  </span>
                </Ring>
              </div>
            </Link>
          );
        })}
      </section>

      {/* Rotating Season Rule & Filter Question */}
      {(activeRule || season.filter) && (
        <section
          aria-label="Season rule"
          className="r-md surface p-6 md:p-8 space-y-4 animate-stagger"
          style={{ "--stagger": pillars.length + 2 } as React.CSSProperties}
        >
          {activeRule && (
            <div className="space-y-2">
              <div
                className="inline-flex items-center gap-2 text-caption"
                style={{ color: "var(--text-2)" }}
              >
                <SparkIcon size={15} />
                <span>Principle in rotation</span>
              </div>
              <p className="text-title">{activeRule.text}</p>
            </div>
          )}
          {season.filter && (
            <div className="pt-3 border-t border-[var(--line)]">
              <p className="text-caption" style={{ color: "var(--text-2)" }}>
                Decision filter: {season.filter}
              </p>
            </div>
          )}
        </section>
      )}

      {/* Quiet "Later" Delay List */}
      {settings.laterItems && settings.laterItems.length > 0 && (
        <section
          aria-label="Later"
          className="space-y-3 animate-stagger"
          style={{ "--stagger": pillars.length + 3 } as React.CSSProperties}
        >
          <div
            className="inline-flex items-center gap-2 text-caption"
            style={{ color: "var(--text-2)" }}
          >
            <ClockIcon size={15} />
            <h2>Later</h2>
          </div>
          <div className="r-md surface p-6 space-y-2">
            {settings.laterItems.map((item, idx) => (
              <p
                key={idx}
                className="text-body"
                style={{ color: "var(--text-2)" }}
              >
                {item}
              </p>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
