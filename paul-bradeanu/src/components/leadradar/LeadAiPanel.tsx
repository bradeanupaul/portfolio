"use client";

import { ExternalLink, Gauge, Loader2, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Select } from "@/components/leadradar/ui/Select";
import { normalizeWebsiteUrl } from "@/lib/leadradar/phone";
import { pagespeedReportUrl } from "@/lib/leadradar/scoring";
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

  const [strategy, setStrategy] = useState<"mobile" | "desktop">(
    cachedPsi?.strategy === "desktop" ? "desktop" : "mobile",
  );
  const [channel, setChannel] = useState<"whatsapp" | "email" | "call">(
    initialChannel(cachedOutreach?.channel),
  );
  const [psiPending, setPsiPending] = useState(false);
  const [msgPending, setMsgPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [psi, setPsi] = useState<PsiPayload | null>(cachedPsi ?? null);
  const [aiSummary, setAiSummary] = useState<string | null>(
    cachedPsi?.aiSummary ?? null,
  );
  const [message, setMessage] = useState<string | null>(
    cachedOutreach?.text ?? null,
  );
  const copiedTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copiedTimer.current != null) window.clearTimeout(copiedTimer.current);
    };
  }, []);

  const hasWebsite = Boolean(lead.website?.trim());

  const scores = useMemo(
    () => [
      { label: "Viteză", title: "Performanță", value: psi?.scores?.performance },
      {
        label: "Acces",
        title: "Accesibilitate",
        value: psi?.scores?.accessibility,
      },
      {
        label: "Practici",
        title: "Best practices",
        value: psi?.scores?.bestPractices,
      },
      { label: "SEO", title: "SEO", value: psi?.scores?.seo },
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
      setCopied(true);
      if (copiedTimer.current != null) window.clearTimeout(copiedTimer.current);
      copiedTimer.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* ignore */
    }
  }

  const strategyLabel =
    psi?.strategy === "desktop"
      ? "Desktop"
      : psi?.strategy === "mobile"
        ? "Mobile"
        : null;

  return (
    <section className="lr-panel relative z-10" aria-label="AI și verificare">
      <header className="px-5 pb-4 pt-5">
        <h2 className="lr-section-title">AI & verificare</h2>
        <p className="lr-section-hint">
          Întâi scorurile PageSpeed, apoi mesajul de outreach
        </p>
        {error ? (
          <p className="mt-3 text-sm text-[var(--lr-danger)]" role="alert">
            {error}
          </p>
        ) : null}
      </header>

      <div className="lr-duo border-t border-[var(--lr-line-soft)]">
        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="lr-section-title">PageSpeed</h3>
              <p className="lr-section-hint">Viteză, acces și SEO</p>
            </div>
            {psi?.scores ? <span className="lr-chip">{strategyLabel}</span> : null}
          </div>

          {hasWebsite ? (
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
                className="lr-btn lr-btn-primary w-full disabled:opacity-60"
              >
                {psiPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Gauge className="h-4 w-4" />
                )}
                {psiPending ? "Măsor…" : "Rulează PageSpeed + AI"}
              </button>
              {!pagespeedReady ? (
                <p className="text-xs text-[var(--lr-warn)]">
                  PAGESPEED_API_KEY lipsește pe server.
                </p>
              ) : null}
            </>
          ) : null}

          <div className="lr-result">
            {!hasWebsite ? (
              <p className="text-sm leading-relaxed text-[var(--lr-muted)]">
                Fără website — oportunitate maximă. Nu există audit PageSpeed de
                rulat.
              </p>
            ) : psi?.scores ? (
              <>
                <p className="lr-result-label">Scoruri</p>
                <div className="grid grid-cols-4 gap-2">
                  {scores.map((item) => (
                    <div
                      key={item.label}
                      className="lr-metric"
                      data-tone={scoreTone(item.value)}
                      title={item.title}
                    >
                      <span>{item.label}</span>
                      <strong>{formatScore(item.value)}</strong>
                    </div>
                  ))}
                </div>
                {normalizeWebsiteUrl(lead.website) ? (
                  <a
                    href={pagespeedReportUrl(normalizeWebsiteUrl(lead.website)!)}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--lr-accent-hover)] hover:underline"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Raport PageSpeed complet
                  </a>
                ) : null}
              </>
            ) : (
              <p className="text-sm leading-relaxed text-[var(--lr-muted)]">
                Niciun audit încă. Alege device-ul și rulează PageSpeed.
              </p>
            )}
            {aiSummary ? (
              <div className="lr-readout">
                <p className="lr-result-label">Rezumat</p>
                <pre>{aiSummary}</pre>
              </div>
            ) : null}
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-3">
          <div>
            <h3 className="lr-section-title">Mesaj outreach</h3>
            <p className="lr-section-hint">WhatsApp, email sau script de apel</p>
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
            className="lr-btn lr-btn-primary w-full disabled:opacity-60"
          >
            {msgPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            {msgPending ? "Generez…" : "Generează mesaj AI"}
          </button>
          {!outreachReady ? (
            <p className="text-xs text-[var(--lr-warn)]">
              GEMINI_API_KEY_OUTREACH lipsește pe server.
            </p>
          ) : null}
          <div className="lr-result">
            {message ? (
              <div className="lr-readout">
                <div className="flex items-center justify-between gap-3">
                  <p className="lr-result-label">Mesaj generat</p>
                  <button type="button" onClick={copyMessage} className="lr-text-btn">
                    {copied ? "Copiat" : "Copiază"}
                  </button>
                </div>
                <pre>{message}</pre>
              </div>
            ) : (
              <p className="text-sm leading-relaxed text-[var(--lr-muted)]">
                Mesajul generat apare aici, gata de copiat.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function initialChannel(
  value: string | undefined,
): "whatsapp" | "email" | "call" {
  if (value === "email" || value === "call" || value === "whatsapp") return value;
  return "whatsapp";
}

function scoreTone(
  value: number | null | undefined,
): "good" | "mid" | "low" | "empty" {
  if (value == null || Number.isNaN(value)) return "empty";
  if (value >= 90) return "good";
  if (value >= 50) return "mid";
  return "low";
}

function formatScore(value: number | null | undefined): string {
  if (value == null || Number.isNaN(value)) return "—";
  return String(Math.round(value));
}
