import React from "react";
import { getSettingsAndSeason } from "../../lib/queries";
import { AppShell } from "../../components/ui/app-shell";

export const dynamic = "force-dynamic";

export default async function AppGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { settings } = await getSettingsAndSeason();
  return <AppShell settings={settings}>{children}</AppShell>;
}

