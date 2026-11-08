import React from "react";
import { notFound } from "next/navigation";
import { getGoalPageData } from "../../../../lib/queries";
import { GoalView } from "../../../../components/season/goal-view";

export const dynamic = "force-dynamic";

export default async function GoalDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getGoalPageData(id);
  if (!data) notFound();

  return (
    <GoalView
      pillar={data.pillar}
      goal={data.goal}
      comments={data.comments}
    />
  );
}

