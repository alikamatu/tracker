import React from "react";
import { getWeekPageData } from "../../../lib/queries";
import { formatWeekRangeCaption } from "../../../lib/dates";
import { WeekView } from "../../../components/week/week-view";

export const dynamic = "force-dynamic";

export default async function WeekPage({
  searchParams,
}: {
  searchParams: Promise<{ w?: string }>;
}) {
  const { w } = await searchParams;
  const data = await getWeekPageData(w);
  const { weekNumber, rangeLabel } = formatWeekRangeCaption(data.activeWeek);

  return (
    <WeekView
      activeWeek={data.activeWeek}
      weekNumber={weekNumber}
      rangeLabel={rangeLabel}
      targets={data.targets}
      weekHistory={data.weekHistory}
      reviews={data.reviews}
      reviewPrompts={data.settings.reviewPrompts}
      activeRule={data.activeRule}
      hidePrivateOnDashboard={data.settings.privacy.hidePrivateOnDashboard}
    />
  );
}

