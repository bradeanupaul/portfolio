import { NextResponse } from "next/server";
import { getSession } from "@/lib/leadradar/auth";
import { getWorkerStatus } from "@/lib/leadradar/usage";

export const instant = false;

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Neautorizat." }, { status: 401 });
  }
  const status = await getWorkerStatus();
  return NextResponse.json({ ok: true, ...status });
}
