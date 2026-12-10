import { IndustryIcon, SiteStatusIcon, TagIcon } from "@/lib/leadradar/discover-icons";
import { cn } from "@/lib/utils";

/** Display helpers: niche icons + site status for Prospecte / Discover. */

export function industryLabel(industry: string | null | undefined): string {
  if (!industry?.trim()) return "—";
  const key = industry.trim().toLowerCase();
  const pretty: Record<string, string> = {
    restaurant: "Restaurant",
    cafe: "Cafenea",
    hotel: "Hotel / pensiune",
    bar: "Bar / pub",
    salon: "Salon / beauty",
    clinic: "Clinică",
    dental: "Stomatologie",
    gym: "Sală fitness",
    auto: "Auto / service",
    bakery: "Patiserie",
    retail: "Retail",
    pharmacy: "Farmacie",
    education: "Educație",
    realestate: "Imobiliare",
    construction: "Construcții",
    legal: "Juridic",
    accounting: "Contabilitate",
    hospitality: "Hospitality",
    general: "General",
  };
  return pretty[key] ?? industry;
}

export function siteStatusLabel(hasWebsite: boolean): { text: string } {
  return hasWebsite ? { text: "cu site" } : { text: "fără site" };
}

export function IndustrySiteLine({
  industry,
  website,
  className,
}: {
  industry: string | null | undefined;
  website: string | null | undefined;
  className?: string;
}) {
  const hasWebsite = Boolean(website?.trim());
  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center gap-1.5 truncate",
        className,
      )}
    >
      <IndustryIcon id={industry} className="h-3 w-3 shrink-0 opacity-80" />
      <span className="truncate">{industryLabel(industry)}</span>
      <span className="opacity-50" aria-hidden>
        ·
      </span>
      <SiteStatusIcon
        hasWebsite={hasWebsite}
        className="h-3 w-3 shrink-0 opacity-80"
      />
      <span className="truncate">{siteStatusLabel(hasWebsite).text}</span>
    </span>
  );
}

export function TagLabel({
  tag,
  className,
}: {
  tag: string;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <TagIcon tag={tag} className="h-3 w-3 shrink-0 opacity-80" />
      <span>{tag}</span>
    </span>
  );
}
