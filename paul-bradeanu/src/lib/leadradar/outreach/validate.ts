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
