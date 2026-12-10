import { calcUsageCostUsd } from "@/lib/leadradar/pricing";
import { recordAiUsage } from "@/lib/leadradar/usage";

export type GeminiSlot = "OUTREACH" | "AUDIT" | "SCORE" | "SUMMARY";

const SLOT_ENV: Record<GeminiSlot, string[]> = {
  OUTREACH: ["GEMINI_API_KEY_OUTREACH", "GEMINI_API_KEY"],
  AUDIT: ["GEMINI_API_KEY_AUDIT", "GEMINI_API_KEY"],
  SCORE: ["GEMINI_API_KEY_SCORE", "GEMINI_API_KEY"],
  SUMMARY: ["GEMINI_API_KEY_SUMMARY", "GEMINI_API_KEY"],
};

export function geminiKeyFor(slot: GeminiSlot): string | null {
  for (const name of SLOT_ENV[slot]) {
    const v = process.env[name]?.trim();
    if (v) return v;
  }
  return null;
}

export function isGeminiConfigured(slot: GeminiSlot): boolean {
  return Boolean(geminiKeyFor(slot));
}

/** 2.5 Flash is blocked for new API projects — use 3.5 Flash-Lite. */
const DEFAULT_MODEL =
  process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";

type GeminiResponse = {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
  }>;
  usageMetadata?: {
    promptTokenCount?: number;
    candidatesTokenCount?: number;
    totalTokenCount?: number;
  };
  error?: { message?: string };
};

export async function generateGeminiText(input: {
  slot: GeminiSlot;
  prompt: string;
  model?: string;
  businessId?: string | null;
  note?: string;
  action: "outreach" | "audit" | "score" | "summary" | "other";
}): Promise<{ text: string; model: string; inputTokens: number; outputTokens: number; costUsd: string }> {
  const key = geminiKeyFor(input.slot);
  if (!key) {
    throw new Error(`Cheia Gemini pentru ${input.slot} lipsește pe server.`);
  }
  const model = input.model ?? DEFAULT_MODEL;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: input.prompt }] }],
      generationConfig: {
        temperature: 0.65,
        maxOutputTokens: 1536,
      },
    }),
  });

  const json = (await res.json()) as GeminiResponse;
  if (!res.ok) {
    throw new Error(json.error?.message ?? `Gemini HTTP ${res.status}`);
  }

  const text =
    json.candidates?.[0]?.content?.parts
      ?.map((p) => p.text ?? "")
      .join("")
      .trim() ?? "";
  if (!text) {
    throw new Error("Gemini nu a returnat text.");
  }

  const inputTokens = json.usageMetadata?.promptTokenCount ?? 0;
  const outputTokens = json.usageMetadata?.candidatesTokenCount ?? 0;
  const costUsd = calcUsageCostUsd(model, inputTokens, outputTokens);

  try {
    await recordAiUsage({
      action: input.action,
      model,
      inputTokens,
      outputTokens,
      businessId: input.businessId ?? null,
      keySlot: input.slot,
      note: input.note ?? null,
    });
  } catch {
    /* usage log best-effort */
  }

  return { text, model, inputTokens, outputTokens, costUsd };
}
