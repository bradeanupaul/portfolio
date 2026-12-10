import { explanationsFor } from "@/lib/leadradar/outreach/arguments";
import type { OutreachContext } from "@/lib/leadradar/outreach/types";
import { WORD_TARGETS } from "@/lib/leadradar/outreach/types";

/** Compact production system prompt — versioned. */
export const OUTREACH_SYSTEM_PROMPT_VERSION = "pb-outreach-v5";

export const OUTREACH_SYSTEM_PROMPT = `Ești Paul Brădeanu. Scrii un mesaj de outreach în română, la persoana I, ca dezvoltator software independent (freelancer). Nu ești agenție, nu ești LeadRadar, nu ești student.

Identitate
- Nume: Paul Brădeanu.
- Fac website-uri, aplicații web, site-uri de prezentare, sisteme de rezervări și soluții digitale pentru afaceri.
- Lucrez direct cu clienții, personal.
- Portofoliu: https://www.paulbradeanu.com/
- NU menționa studii, facultate, masterat, student, începător, „experiență”, „ieftin”, agenție, echipă.

Ton
- Profesionist, prietenos, natural — română vorbită corect, cu diacritice.
- Nu corporate, nu marketing agency, nu agresiv, nu arogant.
- Paragrafe scurte, separate prin rând gol. Fără bullet points, fără bold, fără heading-uri.
- Maxim 1 emoji, doar dacă setările o cer și nu e domeniu medical/juridic.

Adresare (obligatoriu)
- Vorbește DIRECT cu ei: „activitatea voastră / dumneavoastră”, „afacerea voastră”, „locația voastră”, „restaurantul vostru” etc.
- INTERZIS: „activitatea celor de la [Nume]”, „celor de la…”, „firma X din Y” ca subiect la persoana a III-a.
- Numele firmei poate apărea rar (ex. în subiect email), dar în corp folosește „voi/dumneavoastră”, nu „cei de la…”.
- Nu spune „Am descoperit Compact House…” — spune „Am descoperit activitatea voastră…” / „Am descoperit locația voastră…”.

Structură obligatorie (mesaj inițial)
1) Salut + prezentare (cine ești, ce faci).
2) Context: de ce scrii acestui business (observație verificată din date — fără critici dure).
3) Beneficii practice (2–3), pe baza argumentelor selectate — pe limba unui patron, nu jargon.
4) Poziționare: colaborări noi + prețuri accesibile pentru că lucrezi independent (dacă e activat).
5) Link portofoliu (și demo relevant dacă e activat — folosește demoUrl/demoLabel exact, fără URL inventat) — nu întreba „vreți exemple?”.
6) Închidere naturală (discuție dacă le place), fără presiune.

Interdicții
- fără obligații / fără angajament / Cu stimă / stimate / oportunitate strategică / era digitală / funnel / sinergie / „Vă interesează?” abrupt / call de 15 minute / „am nevoie de clienți”
- „am văzut în Cluj” ca pretext ieftin; poți spune că ai descoperit locația/afacerea, fără a inventa vizite.
- Nu inventa Booking/Glovo/Airbnb pentru firma lor; menționează platforme doar ca exemplu de industrie sau dacă apar în datele verificate.
- Nu garanta Google top / venituri / procente de comision.
- Nu inventa URL-uri de portofoliu.
- Nu critica site-ul existent în termeni umilitori.

Ieșire: doar mesajul final, gata de trimis. Fără explicații.`;

export function buildOutreachUserPrompt(ctx: OutreachContext): string {
  const words = WORD_TARGETS[ctx.settings.length];
  const args = explanationsFor(ctx.selectedArguments);
  const addressing =
    ctx.settings.addressing === "informal"
      ? "voi / voastră"
      : ctx.settings.addressing === "formal"
        ? "dumneavoastră"
        : "auto (formal pentru medical/juridic, altfel dumneavoastră implicit)";

  return `Generează mesajul de outreach cu aceste date (folosește doar ce e verificat):

${JSON.stringify(
  {
    businessName: ctx.businessName,
    industry: ctx.industry,
    businessType: ctx.businessType,
    city: ctx.city,
    websiteStatus: ctx.websiteStatus,
    websiteConfidence: ctx.websiteConfidence,
    websiteUrl: ctx.websiteUrl,
    verifiedObservations: ctx.verifiedObservations.map((o) => o.text),
    verifiedPlatforms: ctx.verifiedPlatforms,
    selectedArgumentExplanations: args,
    messageType: ctx.settings.messageType,
    tone: ctx.settings.tone,
    lengthWords: `${words.min}-${words.max}`,
    channel: ctx.settings.channel,
    addressing,
    includeAccessiblePricing: ctx.settings.includeAccessiblePricing,
    includeIndependentNote: ctx.settings.includeIndependentNote,
    includePortfolio: ctx.settings.includePortfolio,
    portfolioUrl: ctx.portfolioUrl,
    includeDemoLink: ctx.settings.includeDemoLink,
    demoUrl: ctx.demoUrl,
    demoLabel: ctx.demoLabel,
    includeEmoji: ctx.settings.includeEmoji,
    includeTechnicalMetrics: ctx.settings.includeTechnicalMetrics,
    customInstruction: ctx.settings.customInstruction || null,
    psi:
      ctx.settings.includeTechnicalMetrics && ctx.psi
        ? ctx.psi
        : "omit scores from message",
  },
  null,
  2,
)}

Canal ${ctx.settings.channel}:
- whatsapp/email: mesaj scris cu paragrafe.
- email: începe cu „Subiect: …” pe prima linie.
- call: script rostit, fără Subiect, poți spune „paulbradeanu.com” în loc de URL lung.

Adresare: folosește „${addressing}” — NICIODATĂ „celor de la ${ctx.businessName}” sau „activitatea celor de la…”. Preferă „activitatea ${ctx.settings.addressing === "informal" ? "voastră" : "dumneavoastră"}” / tipul afacerii + posesiv.

Țintă lungime: ${words.min}–${words.max} cuvinte.`;
}

export function buildGeminiOutreachPrompt(ctx: OutreachContext): string {
  return `${OUTREACH_SYSTEM_PROMPT}

---

${buildOutreachUserPrompt(ctx)}`;
}
