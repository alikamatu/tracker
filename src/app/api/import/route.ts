import { NextRequest, NextResponse } from "next/server";
import { importData } from "../../../actions";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const dryRun = body?.dryRun !== false;
    const payload = body?.data ?? body;
    const res = await importData(payload, { dryRun });

    if (!res.ok) {
      return NextResponse.json(
        { ok: false, error: res.error || "Import failed" },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true, ...res.data });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Invalid JSON body",
      },
      { status: 400 }
    );
  }
}

