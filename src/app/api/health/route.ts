import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/db";

export async function GET() {
  try {
    await connectDB();
    return NextResponse.json({ ok: true, status: "healthy" });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        status: "error",
        error: err instanceof Error ? err.message : "Database unreachable",
      },
      { status: 500 }
    );
  }
}

