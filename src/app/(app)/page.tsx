import React from "react";
import { getTodayPageData } from "../../lib/queries";
import { formatTodayHeader, getSeasonDayStats } from "../../lib/dates";
import { TodayView } from "../../components/today/today-view";

export const dynamic = "force-dynamic";

export default async function TodayPage() {
  const data = await getTodayPageData();
  const { weekday, dayNumber, monthYear } = formatTodayHeader(data.today);
  const { dayIndex, totalDays } = getSeasonDayStats(
    data.season.startDate,
    data.season.endDate,
    data.today
  );

  return (
    <TodayView
      today={data.today}
      weekday={weekday}
      dayNumber={dayNumber}
      monthYear={monthYear}
      dayIndex={dayIndex}
      totalDays={totalDays}
      quote={data.quote}
      initialHabits={data.habits}
      initialDueSteps={data.dueSteps}
      initialDayNotes={data.dayNotes}
      hidePrivateOnDashboard={data.settings.privacy.hidePrivateOnDashboard}
    />
  );
}

