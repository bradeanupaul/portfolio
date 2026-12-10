import { NextResponse } from "next/server";
import { getSession } from "@/lib/leadradar/auth";
import { generateGeminiText, isGeminiConfigured } from "@/lib/leadradar/gemini";
import { normalizeWebsiteUrl } from "@/lib/leadradar/phone";
import {
  isPageSpeedConfigured,
  runPageSpeed,
} from "@/lib/leadradar/pagespeed";
import { computeOpportunityScore } from "@/lib/leadradar/scoring";
import { addActivity, getBusinessById, updateBusiness } from "@/lib/leadradar/store";

export const instant = false;
export const maxDuration = 90;

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Neautentificat." }, { status: 401 });
  }

  const { id } = await context.params;
  const lead = await getBusinessById(id);
  if (!lead) {
    return NextResponse.json({ ok: false, message: "Lead negăsit." }, { status: 404 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    strategy?: "mobile" | "desktop";
  };
  const strategy = body.strategy === "desktop" ? "desktop" : "mobile";
  const site = normalizeWebsiteUrl(lead.website);
  if (!site) {
    return NextResponse.json(
      { ok: false, message: "Prospectul nu are website." },
      { status: 400 },
    );
  }
  if (!isPageSpeedConfigured()) {
    return NextResponse.json(
      { ok: false, message: "PAGESPEED_API_KEY lipsește pe Vercel." },
      { status: 503 },
    );
  }

  const psi = await runPageSpeed(site, strategy);
  if (psi.rawError) {
    return NextResponse.json({ ok: false, message: psi.rawError }, { status: 502 });
  }

  let aiSummary: string | null = null;
  let aiMeta: { model: string; costUsd: string } | null = null;
  if (isGeminiConfigured("AUDIT")) {
    try {
      const out = await generateGeminiText({
        slot: "AUDIT",
        action: "audit",
        businessId: lead.id,
        note: `PageSpeed ${strategy} ${site}`,
        prompt: `Ești consultant web pentru IMM-uri din România. Analizează scorurile PageSpeed Insights și dă recomandări practice, scurte, în română.

Firmă: ${lead.name}
URL: ${site}
Device: ${strategy}
Scoruri (0-100):
- Performance: ${psi.scores.performance ?? "n/a"}
- Accessibility: ${psi.scores.accessibility ?? "n/a"}
- Best Practices: ${psi.scores.bestPractices ?? "n/a"}
- SEO: ${psi.scores.seo ?? "n/a"}

Răspunde cu:
1) Verdict într-o frază
2) 3-5 probleme probabile
3) 3 acțiuni concrete (prioritizate)
Text clar, fără markdown greu.`,
      });
      aiSummary = out.text;
      aiMeta = { model: out.model, costUsd: out.costUsd };
    } catch {
      aiSummary = null;
    }
  }

  const rating =
    typeof lead.metadata?.rating === "number" ? lead.metadata.rating : null;
  const reviewCount =
    typeof lead.metadata?.userRatingCount === "number"
      ? lead.metadata.userRatingCount
      : null;
  const score = computeOpportunityScore({
    hasWebsite: true,
    rating,
    reviewCount,
    pagespeed: psi.scores,
  });

  await updateBusiness(id, {
    score,
    metadata: {
      pagespeed: {
        ...psi,
        aiSummary,
        aiMeta,
        checkedAt: new Date().toISOString(),
        checkedBy: session.email,
      },
    },
  });

  try {
    await addActivity(
      id,
      "pagespeed",
      `PageSpeed ${strategy}: Perf ${psi.scores.performance ?? "—"} / SEO ${psi.scores.seo ?? "—"} · oport. ${score}`,
      session.email,
    );
  } catch {
    /* ignore */
  }

  return NextResponse.json({
    ok: true,
    pagespeed: psi,
    aiSummary,
    aiMeta,
    score,
  });
}
