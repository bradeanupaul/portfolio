import type { PageSpeedScores } from "@/lib/leadradar/pagespeed";

/** Higher = worse digital presence = more interesting lead. */
export type OpportunityInput = {
  hasWebsite: boolean;
  rating?: number | null;
  reviewCount?: number | null;
  pagespeed?: PageSpeedScores | null;
};

export function hasUsableContact(input: {
  phone?: string | null;
  email?: string | null;
}): boolean {
  return Boolean(input.phone?.trim() || input.email?.trim());
}

function clampScore(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}

function gap(score: number | null | undefined, fallback: number): number {
  const v = typeof score === "number" && !Number.isNaN(score) ? score : fallback;
  return Math.max(0, 100 - v);
}

/**
 * Opportunity score: prefer no site / broken site / weak Google presence.
 * Requires a contact method separately (see hasUsableContact).
 */
export function computeOpportunityScore(input: OpportunityInput): number {
  const rating = input.rating ?? 3.8;
  const reviews = input.reviewCount ?? 0;
  // Low rating / thin reviews = easier sales conversation.
  const weakReviews = Math.max(0, (4.6 - rating) * 10);
  const thinPresence = Math.max(0, 22 - Math.min(reviews, 60) * 0.35);

  if (!input.hasWebsite) {
    // No site at all — top priority if we can reach them.
    return clampScore(78 + weakReviews * 0.55 + thinPresence * 0.45);
  }

  const psi = input.pagespeed;
  const siteWeakness =
    gap(psi?.performance, 52) * 0.42 +
    gap(psi?.seo, 55) * 0.28 +
    gap(psi?.accessibility, 62) * 0.12 +
    gap(psi?.bestPractices, 62) * 0.12;

  // Having any site starts lower than "no site"; bad PSI climbs back up.
  return clampScore(
    16 + siteWeakness * 0.72 + weakReviews * 0.35 + thinPresence * 0.28,
  );
}

export function pagespeedReportUrl(siteUrl: string): string {
  return `https://pagespeed.web.dev/report?url=${encodeURIComponent(siteUrl)}`;
}
