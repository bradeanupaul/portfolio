import { NextResponse } from "next/server";
import { getSession } from "@/lib/leadradar/auth";
import { generateGeminiText, isGeminiConfigured } from "@/lib/leadradar/gemini";
import { addActivity, getBusinessById, updateBusiness } from "@/lib/leadradar/store";

export const instant = false;
export const maxDuration = 30;

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Neautentificat." }, { status: 401 });
  }
  if (!isGeminiConfigured("OUTREACH")) {
    return NextResponse.json(
      { ok: false, message: "GEMINI_API_KEY_OUTREACH lipsește pe Vercel." },
      { status: 503 },
    );
  }

  const { id } = await context.params;
  const lead = await getBusinessById(id);
  if (!lead) {
    return NextResponse.json({ ok: false, message: "Lead negăsit." }, { status: 404 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    channel?: "whatsapp" | "email" | "call";
  };
  const channel = body.channel ?? "whatsapp";

  const pagespeed = lead.metadata?.pagespeed as
    | {
        scores?: {
          performance?: number | null;
          seo?: number | null;
        };
        aiSummary?: string | null;
      }
    | undefined;

  const channelHint =
    channel === "email"
      ? "Scrie un email scurt (subiect + corp), ton profesionist, română."
      : channel === "call"
        ? "Scrie un script de apel de 30-45 secunde, română, natural."
        : "Scrie un mesaj WhatsApp scurt (max 500 caractere), prietenos, română, fără emoji excesive.";

  try {
    const out = await generateGeminiText({
      slot: "OUTREACH",
      action: "outreach",
      businessId: lead.id,
      note: `Outreach ${channel} · ${lead.name}`,
      prompt: `Ești specialist în outbound B2B pentru agenții web din România. Generează un mesaj de contact pentru acest prospect.

Firmă: ${lead.name}
Oraș: ${lead.city ?? "—"}
Industrie: ${lead.industry ?? "—"}
Website: ${lead.website ?? "fără site"}
Telefon: ${lead.phone ?? "—"}
Scor lead: ${lead.score}
PageSpeed perf: ${pagespeed?.scores?.performance ?? "n/a"}
PageSpeed SEO: ${pagespeed?.scores?.seo ?? "n/a"}
Context audit: ${pagespeed?.aiSummary?.slice(0, 600) ?? "indisponibil"}

${channelHint}
Menționează concret o problemă/oportunitate (site lent, SEO, lipsă site) dacă datele există.
Semnează generic ca Paul / LeadRadar, fără a inventa prețuri.`,
    });

    await updateBusiness(id, {
      metadata: {
        outreach: {
          channel,
          text: out.text,
          model: out.model,
          costUsd: out.costUsd,
          generatedAt: new Date().toISOString(),
          generatedBy: session.email,
        },
      },
    });

    try {
      await addActivity(
        id,
        "outreach_ai",
        `Mesaj ${channel} generat cu AI`,
        session.email,
      );
    } catch {
      /* ignore */
    }

    return NextResponse.json({
      ok: true,
      channel,
      text: out.text,
      model: out.model,
      costUsd: out.costUsd,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        message: err instanceof Error ? err.message : "Generarea a eșuat.",
      },
      { status: 502 },
    );
  }
}
