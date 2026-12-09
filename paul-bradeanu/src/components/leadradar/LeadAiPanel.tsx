"use client";

import {
  Gauge,
  Loader2,
  MessageSquareText,
  Sparkles,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Select } from "@/components/leadradar/ui/Select";
import type { Business } from "@/lib/leadradar/types";

type LeadAiPanelProps = {
  lead: Business;
  pagespeedReady: boolean;
  outreachReady: boolean;
};

type PsiPayload = {
  scores?: {
    performance?: number | null;
    accessibility?: number | null;
    bestPractices?: number | null;
    seo?: number | null;
  };
  strategy?: string;
  aiSummary?: string | null;
};

export function LeadAiPanel({
  lead,
  pagespeedReady,
  outreachReady,
}: LeadAiPanelProps) {
  const router = useRouter();
  const cachedPsi = lead.metadata?.pagespeed as PsiPayload | undefined;
  const cachedOutreach = lead.metadata?.outreach as
    | { channel?: string; text?: string; costUsd?: string }
    | undefined;

  const [strategy, setStrategy] = useState<"mobile" | "desktop">("mobile");
  const [channel, setChannel] = useState<"whatsapp" | "email" | "call">(
    "whatsapp",
  );
  const [psiPending, setPsiPending] = useState(false);
  const [msgPending, setMsgPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [psi, setPsi] = useState<PsiPayload | null>(cachedPsi ?? null);
  const [aiSummary, setAiSummary] = useState<string | null>(
    cachedPsi?.aiSummary ?? null,
  );
  const [message, setMessage] = useState<string | null>(
    cachedOutreach?.text ?? null,
  );

  const hasWebsite = Boolean(lead.website?.trim());

  const scores = useMemo(
    () => [
      { label: "Perf", value: psi?.scores?.performance },
      { label: "A11y", value: psi?.scores?.accessibility },
      { label: "BP", value: psi?.scores?.bestPractices },
      { label: "SEO", value: psi?.scores?.seo },
    ],
    [psi],
  );

  async function runPageSpeed() {
    setPsiPending(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/leadradar/businesses/${lead.id}/ai/pagespeed`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ strategy }),
        },
      );
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        pagespeed?: PsiPayload;
        aiSummary?: string | null;
      };
      if (!res.ok || !data.ok) {
        setError(data.message ?? "PageSpeed a eșuat.");
        return;
      }
      setPsi(data.pagespeed ?? null);
      setAiSummary(data.aiSummary ?? null);
      router.refresh();
    } catch {
      setError("Rețeaua a eșuat la PageSpeed.");
    } finally {
      setPsiPending(false);
    }
  }

  async function runOutreach() {
    setMsgPending(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/leadradar/businesses/${lead.id}/ai/outreach`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ channel }),
        },
      );
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        text?: string;
      };
      if (!res.ok || !data.ok) {
        setError(data.message ?? "Generarea mesajului a eșuat.");
        return;
      }
      setMessage(data.text ?? null);
      router.refresh();
    } catch {
      setError("Rețeaua a eșuat la generare mesaj.");
    } finally {
      setMsgPending(false);
    }
  }

  async function copyMessage() {
    if (!message) return;
    try {
      await navigator.clipboard.writeText(message);
    } catch {
      /* ignore */
    }
  }

  return (
    <section className="lr-panel space-y-5 p-5">
      <div>
        <h2 className="lr-section-title flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[var(--lr-accent-hover)]" />
          AI & verificare
        </h2>
        <p className="lr-section-hint">
          PageSpeed pe site + mesaje de outreach generate cu Gemini
        </p>
      </div>

      {error ? (
        <p className="text-sm text-[var(--lr-danger)]" role="alert">
          {error}
        </p>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-[var(--lr-line-soft)] bg-[var(--lr-chip-bg)] p-4">
          <div className="mb-3 flex items-center gap-2">
            <Gauge className="h-4 w-4 text-[var(--lr-accent-hover)]" />
            <h3 className="text-sm font-semibold">PageSpeed Insights</h3>
          </div>
          {!hasWebsite ? (
            <p className="text-sm text-[var(--lr-muted)]">
              Fără website — nu pot rula auditul.
            </p>
          ) : (
            <>
              <Select
                label="Device"
                value={strategy}
                onChange={(v) => setStrategy(v as "mobile" | "desktop")}
                options={[
                  { value: "mobile", label: "Mobile" },
                  { value: "desktop", label: "Desktop" },
                ]}
              />
              <button
                type="button"
                onClick={runPageSpeed}
                disabled={!pagespeedReady || psiPending}
                className="lr-btn lr-btn-primary mt-3 w-full disabled:opacity-60"
              >
                {psiPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Gauge className="h-4 w-4" />
                )}
                {psiPending ? "Măsor…" : "Rulează PageSpeed + AI"}
              </button>
              {!pagespeedReady ? (
                <p className="mt-2 text-xs text-[var(--lr-warn)]">
                  PAGESPEED_API_KEY lipsește pe server.
                </p>
              ) : null}
              {psi?.scores ? (
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {scores.map((s) => (
                    <div
                      key={s.label}
                      className="rounded-xl bg-[var(--lr-bg-raised)] px-2 py-2 text-center"
                    >
                      <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--lr-muted)]">
                        {s.label}
                      </p>
                      <p className="mt-1 text-lg font-bold tabular-nums">
                        {s.value ?? "—"}
                      </p>
                    </div>
                  ))}
                </div>
              ) : null}
              {aiSummary ? (
                <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-[var(--lr-bg-raised)] px-3 py-2.5 text-xs leading-relaxed text-[var(--lr-fg)]">
                  {aiSummary}
                </pre>
              ) : null}
            </>
          )}
        </div>

        <div className="rounded-2xl border border-[var(--lr-line-soft)] bg-[var(--lr-chip-bg)] p-4">
          <div className="mb-3 flex items-center gap-2">
            <MessageSquareText className="h-4 w-4 text-[var(--lr-accent-hover)]" />
            <h3 className="text-sm font-semibold">Mesaj outreach</h3>
          </div>
          <Select
            label="Canal"
            value={channel}
            onChange={(v) => setChannel(v as "whatsapp" | "email" | "call")}
            options={[
              { value: "whatsapp", label: "WhatsApp" },
              { value: "email", label: "Email" },
              { value: "call", label: "Script apel" },
            ]}
          />
          <button
            type="button"
            onClick={runOutreach}
            disabled={!outreachReady || msgPending}
            className="lr-btn lr-btn-primary mt-3 w-full disabled:opacity-60"
          >
            {msgPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            {msgPending ? "Generez…" : "Generează mesaj AI"}
          </button>
          {!outreachReady ? (
            <p className="mt-2 text-xs text-[var(--lr-warn)]">
              GEMINI_API_KEY_OUTREACH lipsește pe server.
            </p>
          ) : null}
          {message ? (
            <div className="mt-3 space-y-2">
              <pre className="max-h-56 overflow-y-auto whitespace-pre-wrap rounded-xl bg-[var(--lr-bg-raised)] px-3 py-2.5 text-xs leading-relaxed">
                {message}
              </pre>
              <button
                type="button"
                onClick={copyMessage}
                className="lr-btn lr-btn-ghost w-full"
              >
                Copiază mesajul
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
