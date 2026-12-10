import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/leadradar/auth";
import { deleteBusinesses } from "@/lib/leadradar/store";

const bodySchema = z.object({
  ids: z.array(z.string().uuid()).min(1).max(200),
});

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, message: "Neautentificat." },
      { status: 401 },
    );
  }

  try {
    const json = await request.json();
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, message: "Listă de ID-uri invalidă." },
        { status: 400 },
      );
    }

    const { deleted, failed } = await deleteBusinesses(parsed.data.ids);
    if (deleted.length === 0) {
      return NextResponse.json(
        {
          ok: false,
          message: "Niciun prospect nu a putut fi șters.",
          deleted,
          failed,
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      ok: true,
      deleted,
      failed,
      message:
        failed.length > 0
          ? `Șterse ${deleted.length}, eșuate ${failed.length}.`
          : undefined,
    });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Ștergerea în masă a eșuat." },
      { status: 500 },
    );
  }
}
