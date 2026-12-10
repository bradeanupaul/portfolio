import { selectArguments } from "@/lib/leadradar/outreach/arguments";
import {
  DEMO_BY_INDUSTRY,
  PORTFOLIO_URL,
  type OutreachContext,
  type OutreachSettings,
  type VerifiedObservation,
  type WebsiteStatus,
} from "@/lib/leadradar/outreach/types";
import { normalizeWebsiteUrl } from "@/lib/leadradar/phone";
import type { Business } from "@/lib/leadradar/types";

const TYPE_LABELS: Record<string, string> = {
  hotel: "unitate de cazare",
  hospitality: "locație",
  restaurant: "restaurant",
  cafe: "cafenea",
  bar: "bar",
  salon: "salon",
  dental: "cabinet stomatologic",
  clinic: "cabinet medical",
  gym: "sală de fitness",
  auto: "service auto",
  bakery: "patiserie",
  pharmacy: "farmacie",
  realestate: "agenție imobiliară",
  construction: "firmă de construcții",
  legal: "cabinet juridic",
  accounting: "cabinet de contabilitate",
  education: "centru educațional",
  retail: "magazin",
  general: "afacere",
};

export function resolveBusinessType(industry: string | null | undefined): string {
  const key = (industry ?? "general").trim().toLowerCase();
  return TYPE_LABELS[key] ?? "afacere";
}

export function resolveWebsiteStatus(lead: Business): {
  status: WebsiteStatus;
  confidence: "high" | "medium" | "low";
  observations: VerifiedObservation[];
} {
  const url = normalizeWebsiteUrl(lead.website);
  const psi = lead.metadata?.pagespeed as
    | {
        scores?: {
          performance?: number | null;
          seo?: number | null;
        };
      }
    | undefined;
  const observations: VerifiedObservation[] = [];

  if (!url) {
    observations.push({
      id: "no_site",
      text: "Nu am reușit să găsesc un website propriu de prezentare.",
    });
    return {
      status: "WEBSITE_NOT_FOUND",
      confidence: "medium",
      observations,
    };
  }

  const perf = psi?.scores?.performance;
  const seo = psi?.scores?.seo;
  if (typeof perf === "number" && perf < 50) {
    observations.push({
      id: "slow_mobile",
      text: "Viteza de încărcare pe telefon pare să poată fi îmbunătățită.",
    });
  }
  if (typeof seo === "number" && seo < 55) {
    observations.push({
      id: "seo_room",
      text: "Există câteva elemente legate de vizibilitatea în căutări care ar putea fi îmbunătățite.",
    });
  }

  if (observations.some((o) => o.id === "slow_mobile" || o.id === "seo_room")) {
    return {
      status: "WEBSITE_PERF_ISSUES",
      confidence: "high",
      observations,
    };
  }

  observations.push({
    id: "has_site",
    text: "Există un website actual de prezentare.",
  });
  return {
    status: "WEBSITE_MODERNIZE",
    confidence: "medium",
    observations,
  };
}

export function buildOutreachContext(
  lead: Business,
  settings: OutreachSettings,
): OutreachContext {
  const industry = (lead.industry ?? "general").trim().toLowerCase() || "general";
  const { status, confidence, observations } = resolveWebsiteStatus(lead);
  const websiteUrl = normalizeWebsiteUrl(lead.website);

  const customObs = settings.customObservation?.trim();
  const verifiedObservations = customObs
    ? [
        ...observations,
        { id: "custom", text: customObs },
      ]
    : observations;

  const selectedArguments = selectArguments({
    industry,
    websiteStatus: status,
    limit: settings.length === "short" ? 2 : 3,
    forced: settings.selectedArguments,
    excluded: settings.excludedArguments,
  });

  const psiMeta = lead.metadata?.pagespeed as
    | { scores?: { performance?: number | null; seo?: number | null } }
    | undefined;

  return {
    businessName: lead.name,
    industry,
    businessType: resolveBusinessType(industry),
    city: lead.city ?? null,
    websiteStatus: status,
    websiteConfidence: confidence,
    websiteUrl,
    verifiedObservations,
    verifiedPlatforms: [],
    selectedArguments,
    psi: psiMeta?.scores
      ? {
          performance: psiMeta.scores.performance,
          seo: psiMeta.scores.seo,
        }
      : undefined,
    settings,
    portfolioUrl: PORTFOLIO_URL,
    demoUrl: settings.includeDemoLink
      ? (DEMO_BY_INDUSTRY[industry]?.url ?? null)
      : null,
    demoLabel: settings.includeDemoLink
      ? (DEMO_BY_INDUSTRY[industry]?.blurb ?? null)
      : null,
  };
}
