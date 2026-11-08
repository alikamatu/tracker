import React from "react";
import { notFound } from "next/navigation";
import { getPillarPageData } from "../../../../lib/queries";
import { PillarView } from "../../../../components/season/pillar-view";

export const dynamic = "force-dynamic";

export default async function PillarDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getPillarPageData(slug);
  if (!data) notFound();

  return (
    <PillarView
      today={data.today}
      pillar={data.pillar}
      goals={data.goals}
      habits={data.habits}
      notes={data.notes}
    />
  );
}

