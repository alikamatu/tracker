"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FoundationEmblemSvg,
  JournalNavIcon,
  SeasonNavIcon,
  SettingsNavIcon,
  TodayNavIcon,
  WeekNavIcon,
} from "../svg/icons";
import type { SerializedSettings } from "../../lib/queries";

const NAV_ITEMS = [
  { href: "/", label: "Today", icon: TodayNavIcon, match: (p: string) => p === "/" },
  {
    href: "/season",
    label: "Season",
    icon: SeasonNavIcon,
    match: (p: string) =>
      p.startsWith("/season") || p.startsWith("/pillar") || p.startsWith("/goal"),
  },
  {
    href: "/week",
    label: "Week",
    icon: WeekNavIcon,
    match: (p: string) => p.startsWith("/week"),
  },
  {
    href: "/journal",
    label: "Journal",
    icon: JournalNavIcon,
    match: (p: string) => p.startsWith("/journal"),
  },
  {
    href: "/settings",
    label: "Settings",
    icon: SettingsNavIcon,
    match: (p: string) => p.startsWith("/settings"),
  },
];

export function AppShell({
  settings,
  children,
}: {
  settings: SerializedSettings;
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme.mode === "system") {
      root.removeAttribute("data-theme");
    } else {
      root.setAttribute("data-theme", settings.theme.mode);
    }
    root.setAttribute("data-radius", settings.theme.radiusScale);
    root.setAttribute("data-weight", settings.theme.textWeight);
    if (settings.theme.accent) {
      root.style.setProperty("--accent", settings.theme.accent);
    } else {
      root.style.setProperty("--accent", "var(--text)");
    }
  }, [
    settings.theme.mode,
    settings.theme.radiusScale,
    settings.theme.textWeight,
    settings.theme.accent,
  ]);

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Desktop Left Rail: 88px, emblem + icons */}
      <aside
        aria-label="Primary navigation"
        className="hidden md:flex md:w-[88px] md:shrink-0 md:flex-col md:items-center md:justify-between md:py-10 md:fixed md:inset-y-0 md:left-0 z-30 border-r"
        style={{ borderColor: "var(--line)" }}
      >
        <Link
          href="/"
          aria-label="Foundation Home"
          className="pressable"
          style={{ color: "var(--text)" }}
        >
          <FoundationEmblemSvg size={34} />
        </Link>

        <nav className="flex flex-col items-center gap-3">
          {NAV_ITEMS.map((item) => {
            const active = item.match(pathname);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-label={item.label}
                aria-current={active ? "page" : undefined}
                title={item.label}
                className="h-12 w-12 r-pill flex items-center justify-center pressable"
                style={{
                  backgroundColor: active ? "var(--text)" : "transparent",
                  color: active ? "var(--ink-inverse)" : "var(--text-2)",
                }}
              >
                <Icon size={22} />
              </Link>
            );
          })}
        </nav>

        <div className="h-8" />
      </aside>

      {/* Main Content Canvas with route transition animation */}
      <div className="flex-1 md:pl-[88px] w-full">
        <main
          key={pathname}
          className="w-full px-6 md:px-16 pt-10 md:pt-16 pb-safe-nav animate-page"
        >
          {children}
        </main>
      </div>

      {/* Mobile Floating Pill Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed left-1/2 -translate-x-1/2 z-40 flex items-center gap-1 p-1.5 r-pill border"
        style={{
          bottom: "calc(16px + env(safe-area-inset-bottom, 0px))",
          backgroundColor: "color-mix(in srgb, var(--bg) 80%, transparent)",
          backdropFilter: "blur(20px) saturate(180%)",
          WebkitBackdropFilter: "blur(20px) saturate(180%)",
          borderColor: "var(--line)",
        }}
      >
        {NAV_ITEMS.map((item) => {
          const active = item.match(pathname);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
              className="min-h-[44px] px-3.5 r-pill inline-flex items-center gap-2 pressable"
              style={{
                backgroundColor: active ? "var(--text)" : "transparent",
                color: active ? "var(--ink-inverse)" : "var(--text-2)",
              }}
            >
              <Icon size={20} />
              {active && (
                <span className="text-caption font-medium">{item.label}</span>
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
