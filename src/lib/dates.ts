/**
 * Pure date and ISO week utilities in APP_TIMEZONE.
 * Weeks always run Monday (1) -> Sunday (7/0).
 */

export function getDefaultTimezone(): string {
  return process.env.APP_TIMEZONE || "Africa/Accra";
}

/**
 * Formats a Date object (or current instant) as YYYY-MM-DD in the given IANA timezone.
 */
export function toLocalDateString(
  date: Date = new Date(),
  timeZone: string = getDefaultTimezone()
): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const parts = formatter.formatToParts(date);
  const year = parts.find((p) => p.type === "year")?.value ?? "2026";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

/**
 * Parses a YYYY-MM-DD string into a UTC noon Date object to avoid DST edge shifts.
 */
export function parseDateString(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1, 12, 0, 0));
}

/**
 * Formats a UTC Date back to YYYY-MM-DD.
 */
export function formatUTCDate(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Adds `days` (positive or negative) to a YYYY-MM-DD date string.
 */
export function addDays(dateStr: string, days: number): string {
  const dt = parseDateString(dateStr);
  dt.setUTCDate(dt.getUTCDate() + days);
  return formatUTCDate(dt);
}

/**
 * Returns the day of week for a YYYY-MM-DD string:
 * 0 = Sunday, 1 = Monday, ..., 6 = Saturday
 */
export function getDayOfWeek(dateStr: string): number {
  return parseDateString(dateStr).getUTCDay();
}

/**
 * Returns the Monday (start) and Sunday (end) YYYY-MM-DD strings for the week containing `dateStr`.
 */
export function getWeekBounds(dateStr: string): {
  monday: string;
  sunday: string;
  days: string[];
} {
  const dow = getDayOfWeek(dateStr); // 0=Sun, 1=Mon...6=Sat
  const offsetToMonday = dow === 0 ? -6 : 1 - dow;
  const monday = addDays(dateStr, offsetToMonday);
  const days: string[] = [];
  for (let i = 0; i < 7; i++) {
    days.push(addDays(monday, i));
  }
  const sunday = days[6];
  return { monday, sunday, days };
}

/**
 * Returns ISO week string "YYYY-Www" (e.g., "2026-W45") for a YYYY-MM-DD string.
 * ISO 8601 week numbering uses Monday as first day of week, and Week 1 is the week with the first Thursday.
 */
export function toISOWeekString(dateStr: string): string {
  const dt = parseDateString(dateStr);
  const dayNum = dt.getUTCDay() || 7; // 1 (Mon) .. 7 (Sun)
  dt.setUTCDate(dt.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1, 12, 0, 0));
  const weekNo = Math.ceil(
    ((dt.getTime() - yearStart.getTime()) / 86400000 + 1) / 7
  );
  return `${dt.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

/**
 * Converts an ISO week string "YYYY-Www" to its Monday YYYY-MM-DD date string.
 */
export function isoWeekToMonday(isoWeek: string): string {
  const match = /^(\d{4})-W(\d{2})$/.exec(isoWeek);
  if (!match) {
    return toLocalDateString();
  }
  const year = Number(match[1]);
  const week = Number(match[2]);
  const jan4 = new Date(Date.UTC(year, 0, 4, 12, 0, 0));
  const jan4Dow = jan4.getUTCDay() || 7; // 1..7
  const week1Monday = new Date(jan4);
  week1Monday.setUTCDate(jan4.getUTCDate() - (jan4Dow - 1));
  const targetMonday = new Date(week1Monday);
  targetMonday.setUTCDate(week1Monday.getUTCDate() + (week - 1) * 7);
  return formatUTCDate(targetMonday);
}

/**
 * Returns an array of `count` ISO week strings ending at `currentWeek` (oldest to newest).
 */
export function getPastISOWeeks(currentWeek: string, count: number = 12): string[] {
  const monday = isoWeekToMonday(currentWeek);
  const weeks: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = addDays(monday, -i * 7);
    weeks.push(toISOWeekString(d));
  }
  return weeks;
}

/**
 * Formats display components for the Today header and Week header.
 */
export function formatTodayHeader(dateStr: string): {
  weekday: string;
  dayNumber: string;
  monthYear: string;
} {
  const dt = parseDateString(dateStr);
  const weekday = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    timeZone: "UTC",
  }).format(dt);
  const dayNumber = String(dt.getUTCDate());
  const monthYear = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(dt);
  return { weekday, dayNumber, monthYear };
}

/**
 * Formats a week's date range caption, e.g. "2 November – 8 November 2026".
 */
export function formatWeekRangeCaption(isoWeek: string): {
  weekNumber: number;
  rangeLabel: string;
  monday: string;
  sunday: string;
} {
  const monday = isoWeekToMonday(isoWeek);
  const { sunday } = getWeekBounds(monday);
  const monDt = parseDateString(monday);
  const sunDt = parseDateString(sunday);
  const weekNumber = Number(isoWeek.split("-W")[1] || 1);

  const monDay = monDt.getUTCDate();
  const sunDay = sunDt.getUTCDate();
  const monMonth = new Intl.DateTimeFormat("en-US", {
    month: "short",
    timeZone: "UTC",
  }).format(monDt);
  const sunMonth = new Intl.DateTimeFormat("en-US", {
    month: "short",
    timeZone: "UTC",
  }).format(sunDt);
  const year = sunDt.getUTCFullYear();

  const rangeLabel =
    monMonth === sunMonth
      ? `${monDay}–${sunDay} ${sunMonth} ${year}`
      : `${monDay} ${monMonth} – ${sunDay} ${sunMonth} ${year}`;

  return { weekNumber, rangeLabel, monday, sunday };
}

/**
 * Computes inclusive days between startDate and endDate, and current day index (1-based).
 */
export function getSeasonDayStats(
  startDate: string,
  endDate: string,
  todayStr: string
): {
  dayIndex: number;
  totalDays: number;
  elapsedPercent: number;
} {
  const start = parseDateString(startDate).getTime();
  const end = parseDateString(endDate).getTime();
  const today = parseDateString(todayStr).getTime();

  const totalDays = Math.max(1, Math.round((end - start) / 86400000) + 1);
  const rawDayIndex = Math.round((today - start) / 86400000) + 1;
  const dayIndex = Math.min(Math.max(1, rawDayIndex), totalDays);
  const elapsedPercent = Math.min(
    100,
    Math.max(0, Math.round((dayIndex / totalDays) * 100))
  );

  return { dayIndex, totalDays, elapsedPercent };
}

