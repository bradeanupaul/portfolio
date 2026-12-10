/** Display helpers: niche emoji + site status for Prospecte / Discover. */

const INDUSTRY_EMOJI: Record<string, string> = {
  restaurant: "🍽️",
  cafe: "☕",
  hotel: "🏨",
  bar: "🍸",
  salon: "💇",
  clinic: "🦷",
  dental: "🦷",
  gym: "🏋️",
  auto: "🚗",
  bakery: "🥐",
  retail: "🛍️",
  pharmacy: "💊",
  education: "📚",
  realestate: "🏠",
  construction: "🧱",
  legal: "⚖️",
  accounting: "📊",
  hospitality: "🛎️",
  general: "🏢",
  custom: "🔎",
};

const TAG_EMOJI: Record<string, string> = {
  ...INDUSTRY_EMOJI,
  places: "📍",
  "has-site": "🌐",
  "no-site": "📭",
  "google-places": "📍",
};

export function industryEmoji(industry: string | null | undefined): string {
  if (!industry) return "🏢";
  const key = industry.trim().toLowerCase();
  return INDUSTRY_EMOJI[key] ?? "🏢";
}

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

export function siteStatusLabel(hasWebsite: boolean): {
  emoji: string;
  text: string;
} {
  return hasWebsite
    ? { emoji: "🌐", text: "cu site" }
    : { emoji: "📭", text: "fără site" };
}

export function formatIndustrySiteLine(
  industry: string | null | undefined,
  website: string | null | undefined,
): string {
  const ind = `${industryEmoji(industry)} ${industryLabel(industry)}`;
  const site = siteStatusLabel(Boolean(website?.trim()));
  return `${ind} · ${site.emoji} ${site.text}`;
}

export function formatTagLabel(tag: string): string {
  const key = tag.trim().toLowerCase();
  if (key.startsWith("opp-")) return `🎯 ${tag}`;
  const emoji = TAG_EMOJI[key];
  if (emoji) return `${emoji} ${tag}`;
  return tag;
}
