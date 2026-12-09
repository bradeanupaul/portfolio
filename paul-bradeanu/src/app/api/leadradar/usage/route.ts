import { NextResponse } from "next/server";
import { getSession } from "@/lib/leadradar/auth";
import { listAiUsage } from "@/lib/leadradar/usage";

export const instant = false;

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Neautorizat." }, { status: 401 });
  }

  const url = new URL(request.url);
  try {
    const items = await listAiUsage({
      from: url.searchParams.get("from"),
      to: url.searchParams.get("to"),
      action: url.searchParams.get("action"),
      model: url.searchParams.get("model"),
      limit: Number(url.searchParams.get("limit") ?? 200) || 200,
    });
    return NextResponse.json({ ok: true, items });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Nu am putut încărca costurile." },
      { status: 500 },
    );
  }
}
