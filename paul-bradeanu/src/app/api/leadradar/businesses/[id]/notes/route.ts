import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/leadradar/auth";
import { addNote, listNotes } from "@/lib/leadradar/store";

type RouteContext = { params: Promise<{ id: string }> };

const bodySchema = z.object({
  body: z.string().trim().min(1).max(8000),
});

export async function GET(_request: Request, context: RouteContext) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Neautentificat." }, { status: 401 });
  }
  const { id } = await context.params;
  try {
    const items = await listNotes(id);
    return NextResponse.json({ ok: true, items });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Notele nu au putut fi încărcate." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request, context: RouteContext) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Neautentificat." }, { status: 401 });
  }
  const { id } = await context.params;
  try {
    const json = await request.json();
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, message: "Notă invalidă." }, { status: 400 });
    }
    const item = await addNote(id, parsed.data.body, session.email);
    return NextResponse.json({ ok: true, item });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Nota nu a putut fi salvată." },
      { status: 500 },
    );
  }
}
