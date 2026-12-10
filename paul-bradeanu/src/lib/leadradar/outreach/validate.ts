import type { OutreachContext } from "@/lib/leadradar/outreach/types";
import { WORD_TARGETS } from "@/lib/leadradar/outreach/types";

const BANNED = [
  /fără\s+(nicio\s+)?obligaț/i,
  /fără\s+(niciun\s+)?angajament/i,
  /cu\s+stimă/i,
  /stimate\s+reprezentant/i,
  /în\s+era\s+digitală/i,
  /funnel/i,
  /sinergie/i,
  /ecosistem\s+digital/i,
  /sunt\s+student/i,
  /masterand/i,
  /la\s+facultate/i,
  /sunt\s+începător/i,
  /site-uri\s+ieftine/i,
  /cele\s+mai\s+mici\s+prețuri/i,
  /LeadRadar/i,
  /prima\s+pagină\s+(pe\s+)?Google/i,
  /garanț(ie|ez).{0,40}(trafic|clienți|vânzări)/i,
];

export type ValidationResult = {
  ok: boolean;
  warnings: string[];
  text: string;
};

function wordCount(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

export function validateOutreachMessage(
  raw: string,
  ctx: OutreachContext,
): ValidationResult {
  let text = raw.trim().replace(/^```[\s\S]*?\n|```$/g, "").trim();
  const warnings: string[] = [];

  if (!/Paul\s+Brădeanu/i.test(text) && !/Paul\s+Bradeanu/i.test(text)) {
    warnings.push("Numele Paul Brădeanu lipsește.");
  }
  if (!/(dezvoltator|freelancer|independent)/i.test(text)) {
    warnings.push("Prezentarea ca dezvoltator/freelancer e slabă.");
  }
  if (ctx.settings.includePortfolio && !/paulbradeanu\.com/i.test(text)) {
    warnings.push("Link-ul de portofoliu lipsește.");
    text = `${text}\n\n${ctx.portfolioUrl}`;
  }
  if (
    ctx.settings.includeAccessiblePricing &&
    !/(accesibil|independent|freelancer|colaborări)/i.test(text)
  ) {
    warnings.push("Poziționarea de prețuri accesibile / independent lipsește.");
  }

  for (const re of BANNED) {
    if (re.test(text)) {
      warnings.push(`Expresie interzisă: ${re.source}`);
      text = text.replace(re, "").replace(/\s{2,}/g, " ");
    }
  }

  const your = ctx.settings.addressing === "informal" ? "voastră" : "dumneavoastră";
  const informal = ctx.settings.addressing === "informal";
  const masc: Record<string, [string, string]> = {
    restaurantul: ["restaurantul vostru", "restaurantul dumneavoastră"],
    hotelul: ["hotelul vostru", "hotelul dumneavoastră"],
    salonul: ["salonul vostru", "salonul dumneavoastră"],
    cabinetul: ["cabinetul vostru", "cabinetul dumneavoastră"],
    magazinul: ["magazinul vostru", "magazinul dumneavoastră"],
    barul: ["barul vostru", "barul dumneavoastră"],
  };
  const beforeAddress = text;
  text = text.replace(
    /(activitatea|afacerea|locația|restaurantul|hotelul|salonul|cabinetul|firma|magazinul|barul)\s+celor\s+de\s+la\s+[^,.\n]+/gi,
    (_m, noun: string) => {
      const n = String(noun).toLowerCase();
      const pair = masc[n];
      if (pair) return informal ? pair[0] : pair[1];
      return `${n} ${your}`;
    },
  );
  if (text !== beforeAddress) {
    warnings.push("Adresare la persoana a III-a („celor de la…”) — corectată.");
  }
  if (/celor\s+de\s+la\s+/i.test(text)) {
    warnings.push("Formulare „celor de la…” eliminată.");
    text = text
      .replace(/\s*celor\s+de\s+la\s+[^.!\n,]+/gi, "")
      .replace(/\s{2,}/g, " ")
      .replace(/\s+([,.])/g, "$1");
  }
  // „Am descoperit Compact House din Cluj” → direct address
  const nameEsc = ctx.businessName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const discoveredName = new RegExp(
    `Am\\s+descoperit\\s+${nameEsc}(\\s+din\\s+[^,.\\n]+)?`,
    "gi",
  );
  const beforeName = text;
  text = text.replace(discoveredName, `Am descoperit activitatea ${your}`);
  if (text !== beforeName) {
    warnings.push("Numele firmei la descoperire — înlocuit cu adresare directă.");
  }

  if (/student|masterand|facultate/i.test(text)) {
    warnings.push("Referință educațională detectată — trebuie eliminată.");
    text = text
      .replace(/[^.]*\b(student|masterand|facultate)[^.]*\./gi, "")
      .trim();
  }

  const target = WORD_TARGETS[ctx.settings.length];
  const words = wordCount(text);
  if (words < target.min - 25) {
    warnings.push(`Mesaj prea scurt (${words} cuvinte; țintă ${target.min}+).`);
  }
  if (words > target.max + 40) {
    warnings.push(`Mesaj prea lung (${words} cuvinte; țintă ≤${target.max}).`);
  }

  if (!/\n\n/.test(text) && ctx.settings.channel !== "call") {
    warnings.push("Lipseau paragrafele — am păstrat textul, editează dacă e nevoie.");
  }

  return { ok: warnings.length === 0, warnings, text: text.trim() };
}
