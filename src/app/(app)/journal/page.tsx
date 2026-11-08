import React from "react";
import { getJournalPageData } from "../../../lib/queries";
import { JournalView } from "../../../components/journal/journal-view";

export const dynamic = "force-dynamic";

export default async function JournalPage() {
  const { notes, pillars } = await getJournalPageData();
  return <JournalView notes={notes} pillars={pillars} />;
}

