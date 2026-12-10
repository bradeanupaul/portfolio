import { buildOutreachContext } from "@/lib/leadradar/outreach/context";
import { buildGeminiOutreachPrompt } from "@/lib/leadradar/outreach/prompt";
import { generateDeterministicMessage } from "@/lib/leadradar/outreach/templates";
import type {
  OutreachContext,
  OutreachSettings,
} from "@/lib/leadradar/outreach/types";
import { DEFAULT_OUTREACH_SETTINGS } from "@/lib/leadradar/outreach/types";
import { validateOutreachMessage } from "@/lib/leadradar/outreach/validate";
import type { Business } from "@/lib/leadradar/types";

export function prepareOutreach(
  lead: Business,
  partial?: Partial<OutreachSettings>,
): OutreachContext {
  const settings: OutreachSettings = {
    ...DEFAULT_OUTREACH_SETTINGS,
    ...partial,
  };
  return buildOutreachContext(lead, settings);
}

export function generateFallbackOutreach(ctx: OutreachContext): {
  text: string;
  warnings: string[];
  mode: "deterministic";
} {
  const raw = generateDeterministicMessage(ctx);
  const validated = validateOutreachMessage(raw, ctx);
  return {
    text: validated.text,
    warnings: validated.warnings,
    mode: "deterministic",
  };
}

export function buildAiOutreachPrompt(ctx: OutreachContext): string {
  return buildGeminiOutreachPrompt(ctx);
}

export function postProcessAiOutreach(
  raw: string,
  ctx: OutreachContext,
): { text: string; warnings: string[]; ok: boolean } {
  const validated = validateOutreachMessage(raw, ctx);
  return {
    text: validated.text,
    warnings: validated.warnings,
    ok: validated.ok,
  };
}
