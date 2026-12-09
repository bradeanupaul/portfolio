import { NextResponse } from "next/server";
import { getSession } from "@/lib/leadradar/auth";
import { createBusiness, listBusinesses } from "@/lib/leadradar/store";
import { createBusinessSchema } from "@/lib/leadradar/types";

async function requireAuth() {
  const session = await getSession();
  return session;
}

export async function GET() {
  const session = await requireAuth();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Neautentificat." }, { status: 401 });
  }
  try {
    const items = await listBusinesses();
    return NextResponse.json({ ok: true, items, total: items.length });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Nu am putut încărca lead-urile." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const session = await requireAuth();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Neautentificat." }, { status: 401 });
  }
  try {
    const json = await request.json();
    const parsed = createBusinessSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, message: "Date invalide.", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }
    const item = await createBusiness(parsed.data);
    return NextResponse.json({ ok: true, item }, { status: 201 });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Lead-ul nu a putut fi creat." },
      { status: 500 },
    );
  }
}