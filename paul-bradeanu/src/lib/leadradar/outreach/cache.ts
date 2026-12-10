import { OUTREACH_SYSTEM_PROMPT_VERSION } from "@/lib/leadradar/outreach/prompt";
import type { OutreachContext } from "@/lib/leadradar/outreach/types";

/** Stable cache key for draft reuse (client + server metadata). */
export function outreachCacheKey(ctx: OutreachContext, model: string): string {
  const payload = {
    v: OUTREACH_SYSTEM_PROMPT_VERSION,
    model,
    name: ctx.businessName,
    industry: ctx.industry,
    status: ctx.websiteStatus,
    obs: ctx.verifiedObservations.map((o) => o.id),
    args: ctx.selectedArguments,
    settings: {
      channel: ctx.settings.channel,
      length: ctx.settings.length,
      tone: ctx.settings.tone,
      addressing: ctx.settings.addressing,
      messageType: ctx.settings.messageType,
      includeAccessiblePricing: ctx.settings.includeAccessiblePricing,
      includeIndependentNote: ctx.settings.includeIndependentNote,
      includePortfolio: ctx.settings.includePortfolio,
      includeDemoLink: ctx.settings.includeDemoLink,
      includeEmoji: ctx.settings.includeEmoji,
      includeTechnicalMetrics: ctx.settings.includeTechnicalMetrics,
      customObservation: ctx.settings.customObservation ?? "",
      customInstruction: ctx.settings.customInstruction ?? "",
    },
  };
  return `outreach:${stableHash(JSON.stringify(payload))}`;
}

function stableHash(input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16);
}
