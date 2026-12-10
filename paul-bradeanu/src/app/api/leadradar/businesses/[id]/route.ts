import { NextResponse } from "next/server";
import { getSession } from "@/lib/leadradar/auth";
import {
  addActivity,
  deleteBusiness,
  getBusinessById,
  updateBusiness,
} from "@/lib/leadradar/store";
import { updateBusinessSchema } from "@/lib/leadradar/types";

type RouteContext = { params: Promise<{ id: string }> };

async function requireAuth() {
  return getSession();
}

export async function GET(_request: Request, context: RouteContext) {
  const session = await requireAuth();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Neautentificat." }, { status: 401 });
  }
  const { id } = await context.params;
  try {
    const item = await getBusinessById(id);
    if (!item) {
      return NextResponse.json({ ok: false, message: "Lead negăsit." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, item });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Nu am putut încărca lead-ul." },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const session = await requireAuth();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Neautentificat." }, { status: 401 });
  }
  const { id } = await context.params;
  try {
    const json = await request.json();
    const parsed = updateBusinessSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, message: "Date invalide.", issues: parsed.error.flatten() },
        { status: 400 },
      );
    }
    const before = await getBusinessById(id);
    const item = await updateBusiness(id, parsed.data);
    if (!item) {
      return NextResponse.json({ ok: false, message: "Lead negăsit." }, { status: 404 });
    }
    if (before && parsed.data.crmStatus && before.crmStatus !== parsed.data.crmStatus) {
      try {
        await addActivity(
          id,
          "status_change",
          `Status: ${before.crmStatus} → ${parsed.data.crmStatus}`,
          session.email,
        );
      } catch {
        // Activity log is best-effort.
      }
    }
    return NextResponse.json({ ok: true, item });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Lead-ul nu a putut fi actualizat." },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const session = await requireAuth();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Neautentificat." }, { status: 401 });
  }
  const { id } = await context.params;
  try {
    const ok = await deleteBusiness(id);
    if (!ok) {
      return NextResponse.json({ ok: false, message: "Lead negăsit." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Lead-ul nu a putut fi șters." },
      { status: 500 },
    );
  }
}