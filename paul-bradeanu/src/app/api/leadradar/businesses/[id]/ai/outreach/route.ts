import { NextResponse } from "next/server";
import { getSession } from "@/lib/leadradar/auth";
import { generateGeminiText, isGeminiConfigured } from "@/lib/leadradar/gemini";
import {
  buildAiOutreachPrompt,
  generateFallbackOutreach,
  outreachCacheKey,
  prepareOutreach,
  postProcessAiOutreach,
  type Addressing,
  type ArgumentId,
  type MessageLength,
  type MessageTone,
  type MessageType,
  type OutreachChannel,
} from "@/lib/leadradar/outreach";
import { OUTREACH_SYSTEM_PROMPT_VERSION } from "@/lib/leadradar/outreach/prompt";
import { addActivity, getBusinessById, updateBusiness } from "@/lib/leadradar/store";

export const instant = false;
export const maxDuration = 60;

type RouteContext = { params: Promise<{ id: string }> };

type Body = {
  channel?: OutreachChannel;
  length?: MessageLength;
  tone?: MessageTone;
  addressing?: Addressing;
  messageType?: MessageType;
  includeAccessiblePricing?: boolean;
  includeIndependentNote?: boolean;
  includePortfolio?: boolean;
  includeDemoLink?: boolean;
  includeEmoji?: boolean;
  includeTechnicalMetrics?: boolean;
  selectedArguments?: ArgumentId[];
  excludedArguments?: ArgumentId[];
  customObservation?: string;
  customInstruction?: string;
  useAi?: boolean;
  forceRegenerate?: boolean;
};

export async function POST(request: Request, context: RouteContext) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ ok: false, message: "Neautentificat." }, { status: 401 });
  }

  const { id } = await context.params;
  const lead = await getBusinessById(id);
  if (!lead) {
    return NextResponse.json({ ok: false, message: "Lead negăsit." }, { status: 404 });
  }

  const body = (await request.json().catch(() => ({}))) as Body;
  const useAi = body.useAi !== false;
  if (useAi && !isGeminiConfigured("OUTREACH")) {
    return NextResponse.json(
      { ok: false, message: "GEMINI_API_KEY_OUTREACH lipsește pe Vercel." },
      { status: 503 },
    );
  }

  const ctx = prepareOutreach(lead, {
    channel: body.channel ?? "whatsapp",
    length: body.length ?? "standard",
    tone: body.tone ?? "friendly_professional",
    addressing: body.addressing ?? "auto",
    messageType: body.messageType ?? "initial_introduction",
    includeAccessiblePricing: body.includeAccessiblePricing ?? true,
    includeIndependentNote: body.includeIndependentNote ?? true,
    includePortfolio: body.includePortfolio ?? true,
    includeDemoLink: body.includeDemoLink ?? false,
    includeEmoji: body.includeEmoji ?? false,
    includeTechnicalMetrics: body.includeTechnicalMetrics ?? false,
    selectedArguments: body.selectedArguments,
    excludedArguments: body.excludedArguments,
    customObservation: body.customObservation,
    customInstruction: body.customInstruction,
    useAi,
  });

  const modelHint = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
  const cacheKey = outreachCacheKey(ctx, modelHint);

  const existing = lead.metadata?.outreach as
    | {
        cacheKey?: string;
        text?: string;
        warnings?: string[];
        mode?: string;
        costUsd?: string;
        model?: string;
      }
    | undefined;

  if (
    !body.forceRegenerate &&
    existing?.cacheKey === cacheKey &&
    existing.text?.trim()
  ) {
    return NextResponse.json({
      ok: true,
      channel: ctx.settings.channel,
      text: existing.text,
      warnings: existing.warnings ?? [],
      mode: existing.mode ?? "cached",
      cached: true,
      costUsd: existing.costUsd ?? "0",
      model: existing.model ?? null,
      cacheKey,
      selectedArguments: ctx.selectedArguments,
      websiteStatus: ctx.websiteStatus,
    });
  }

  try {
    let text: string;
    let warnings: string[] = [];
    let mode: "ai" | "deterministic" = "deterministic";
    let model: string | null = null;
    let costUsd = "0";

    if (useAi) {
      const prompt = buildAiOutreachPrompt(ctx);
      const out = await generateGeminiText({
        slot: "OUTREACH",
        action: "outreach",
        businessId: lead.id,
        note: `Outreach ${ctx.settings.channel} · ${lead.name} · ${OUTREACH_SYSTEM_PROMPT_VERSION}`,
        prompt,
      });
      const processed = postProcessAiOutreach(out.text, ctx);
      text = processed.text;
      warnings = processed.warnings;
      mode = "ai";
      model = out.model;
      costUsd = out.costUsd;
    } else {
      const fallback = generateFallbackOutreach(ctx);
      text = fallback.text;
      warnings = fallback.warnings;
      mode = "deterministic";
    }

    await updateBusiness(id, {
      metadata: {
        outreach: {
          channel: ctx.settings.channel,
          text,
          warnings,
          mode,
          model,
          costUsd,
          cacheKey,
          promptVersion: OUTREACH_SYSTEM_PROMPT_VERSION,
          settings: ctx.settings,
          selectedArguments: ctx.selectedArguments,
          websiteStatus: ctx.websiteStatus,
          generatedAt: new Date().toISOString(),
          generatedBy: session.email,
        },
      },
    });

    try {
      await addActivity(
        id,
        "outreach_ai",
        `Mesaj ${ctx.settings.channel} generat (${mode})`,
        session.email,
      );
    } catch {
      /* ignore */
    }

    return NextResponse.json({
      ok: true,
      channel: ctx.settings.channel,
      text,
      warnings,
      mode,
      cached: false,
      model,
      costUsd,
      cacheKey,
      selectedArguments: ctx.selectedArguments,
      websiteStatus: ctx.websiteStatus,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        message: err instanceof Error ? err.message : "Generarea a eșuat.",
      },
      { status: 502 },
    );
  }
}
