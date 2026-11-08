import { NextResponse } from "next/server";
import { exportData } from "../../../actions";

export async function GET() {
  const res = await exportData();
  if (!res.ok || !res.data) {
    return NextResponse.json(
      { error: res.error || "Export failed" },
      { status: 400 }
    );
  }

  return new NextResponse(JSON.stringify(res.data, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": 'attachment; filename="foundation-export.json"',
    },
  });
}

