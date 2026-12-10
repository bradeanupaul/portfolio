/** Gemini list prices (USD per 1M tokens). Update when Google changes rates. */
export type ModelPricing = {
  model: string;
  label: string;
  inputPer1M: number;
  outputPer1M: number;
};

export const GEMINI_PRICING: Record<string, ModelPricing> = {
  "gemini-3.5-flash-lite": {
    model: "gemini-3.5-flash-lite",
    label: "Gemini 3.5 Flash-Lite",
    inputPer1M: 0.3,
    outputPer1M: 2.5,
  },
  "gemini-3.8-flash": {
    model: "gemini-3.8-flash",
    label: "Gemini 3.8 Flash",
    inputPer1M: 0.5,
    outputPer1M: 3.0,
  },
  // Kept for historical Costuri AI rows.
  "gemini-2.5-flash": {
    model: "gemini-2.5-flash",
    label: "Gemini 2.5 Flash (legacy)",
    inputPer1M: 0.15,
    outputPer1M: 0.6,
  },
  "gemini-2.0-flash": {
    model: "gemini-2.0-flash",
    label: "Gemini 2.0 Flash (legacy)",
    inputPer1M: 0.1,
    outputPer1M: 0.4,
  },
  "gemini-2.5-pro": {
    model: "gemini-2.5-pro",
    label: "Gemini 2.5 Pro (legacy)",
    inputPer1M: 1.25,
    outputPer1M: 10,
  },
};

export const AI_ACTIONS = [
  "outreach",
  "audit",
  "score",
  "summary",
  "other",
] as const;

export type AiAction = (typeof AI_ACTIONS)[number];

export const AI_ACTION_LABELS: Record<AiAction, string> = {
  outreach: "Mesaj outreach",
  audit: "Audit site",
  score: "Scor lead",
  summary: "Rezumat",
  other: "Altele",
};

export const AI_ACTION_HINTS: Record<AiAction, string> = {
  outreach: "Generare email / mesaj de contact",
  audit: "Analiză website + PageSpeed context",
  score: "Estimare prioritate lead",
  summary: "Rezumat scurt pentru card / listă",
  other: "Apeluri AI fără categorie",
};

/** Exact cost in USD as decimal string with 8 fraction digits. */
export function calcUsageCostUsd(
  model: string,
  inputTokens: number,
  outputTokens: number,
): string {
  const pricing =
    GEMINI_PRICING[model] ?? GEMINI_PRICING["gemini-3.5-flash-lite"]!;
  const input = Number(inputTokens) || 0;
  const output = Number(outputTokens) || 0;
  // Work in nano-USD (1e-9) to avoid float noise, then format to 8 dp.
  const nano =
    Math.round((input * pricing.inputPer1M * 1e9) / 1_000_000) +
    Math.round((output * pricing.outputPer1M * 1e9) / 1_000_000);
  const whole = Math.trunc(nano / 1e9);
  const frac = Math.abs(nano % 1e9)
    .toString()
    .padStart(9, "0")
    .slice(0, 8);
  return `${whole}.${frac}`;
}

export function formatUsd(amount: string | number): string {
  const n = typeof amount === "number" ? amount : Number(amount);
  if (!Number.isFinite(n)) return "$0.00000000";
  return `$${n.toFixed(8)}`;
}

export function sumUsd(amounts: Array<string | number>): string {
  const scale = BigInt(100000000);
  let nano = BigInt(0);
  for (const a of amounts) {
    const s =
      typeof a === "number" ? a.toFixed(8) : String(a ?? "0").trim();
    const neg = s.startsWith("-");
    const clean = neg ? s.slice(1) : s;
    const [w = "0", f = "0"] = clean.split(".");
    const frac = (f + "00000000").slice(0, 8);
    const part = BigInt(w || "0") * scale + BigInt(frac);
    nano += neg ? -part : part;
  }
  const neg = nano < BigInt(0);
  const abs = neg ? -nano : nano;
  const whole = abs / scale;
  const frac = (abs % scale).toString().padStart(8, "0");
  return `${neg ? "-" : ""}${whole}.${frac}`;
}
