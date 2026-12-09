import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/leadradar/auth";
import {
  getLeadRadarSecret,
  getLeadRadarSupabase,
  isLeadRadarSupabaseConfigured,
} from "@/lib/leadradar/supabase-server";

export const instant = false;

const bodySchema = z.object({
  type: z.string().min(1).max(80),
  payload: z.record(z.string(), z.unknown()).optional(),
});

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Neautentificat." }, { status: 401 });
  }
  if (!isLeadRadarSupabaseConfigured()) {
    return NextResponse.json(
      { ok: false, message: "Store cloud neconfigurat." },
      { status: 503 },
    );
  }

  try {
    const json = await request.json();
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, message: "Payload invalid." }, { status: 400 });
    }
    const supabase = getLeadRadarSupabase();
    const { data, error } = await supabase.rpc("lr_enqueue_job", {
      p_secret: getLeadRadarSecret(),
      p_type: parsed.data.type,
      p_payload: parsed.data.payload ?? {},
    });
    if (error) throw error;
    return NextResponse.json({ ok: true, item: data });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Nu am putut crea jobul." },
      { status: 500 },
    );
  }
}
