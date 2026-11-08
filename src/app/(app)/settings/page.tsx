import React from "react";
import { getSettingsPageData } from "../../../lib/queries";
import { SettingsView } from "../../../components/settings/settings-view";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const data = await getSettingsPageData();
  return (
    <SettingsView
      settings={data.settings}
      season={data.season}
      pillars={data.pillars}
      goals={data.goals}
      habits={data.habits}
      scorecardTargets={data.scorecardTargets}
      rules={data.rules}
      quotes={data.quotes}
    />
  );
}

