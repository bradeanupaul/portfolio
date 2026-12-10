import { NextResponse } from "next/server";
import { getSession } from "@/lib/leadradar/auth";
import type { PageSpeedScores } from "@/lib/leadradar/pagespeed";
import { computeOpportunityScore } from "@/lib/leadradar/scoring";
import { listBusinesses, updateBusiness } from "@/lib/leadradar/store";

export const instant = false;
export const maxDuration = 60;

function readPsiScores(meta: Record<string, unknown> | undefined): PageSpeedScores | null {
  const raw = meta?.pagespeed as { scores?: PageSpeedScores } | undefined;
  return raw?.scores ?? null;
}

/** Recalculate opportunity scores for all leads from website + PageSpeed + rating. */
export async function POST() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Neautentificat." }, { status: 401 });
  }

  const items = await listBusinesses();
  let updated = 0;

  for (const lead of items) {
    const hasWebsite = Boolean(lead.website?.trim());
    const rating =
      typeof lead.metadata?.rating === "number" ? lead.metadata.rating : null;
    const reviewCount =
      typeof lead.metadata?.userRatingCount === "number"
        ? lead.metadata.userRatingCount
        : null;
    const score = computeOpportunityScore({
      hasWebsite,
      rating,
      reviewCount,
      pagespeed: hasWebsite ? readPsiScores(lead.metadata) : null,
    });
    if (score === lead.score) continue;
    await updateBusiness(lead.id, { score });
    updated += 1;
  }

  return NextResponse.json({ ok: true, total: items.length, updated });
}
