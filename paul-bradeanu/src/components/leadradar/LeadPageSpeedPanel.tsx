"use client";

import { ExternalLink, Gauge, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Select } from "@/components/leadradar/ui/Select";
import { normalizeWebsiteUrl } from "@/lib/leadradar/phone";
import { pagespeedReportUrl } from "@/lib/leadradar/scoring";
import type { Business } from "@/lib/leadradar/types";

type LeadPageSpeedPanelProps = {
  lead: Business;
  pagespeedReady: boolean;
  /** When true, omit outer panel chrome (embed in a duo cell). */
  embedded?: boolean;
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

export function LeadPageSpeedPanel({
  lead,
  pagespeedReady,
  embedded = false,
}: LeadPageSpeedPanelProps) {
  const router = useRouter();
  const cachedPsi = lead.metadata?.pagespeed as PsiPayload | undefined;

  const [strategy, setStrategy] = useState<"mobile" | "desktop">(
    cachedPsi?.strategy === "desktop" ? "desktop" : "mobile",
  );
  const [psiPending, setPsiPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [psi, setPsi] = useState<PsiPayload | null>(cachedPsi ?? null);
  const [aiSummary, setAiSummary] = useState<string | null>(
    cachedPsi?.aiSummary ?? null,
  );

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

  const strategyLabel =
    psi?.strategy === "desktop"
      ? "Desktop"
      : psi?.strategy === "mobile"
        ? "Mobile"
        : null;

  const body = (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="lr-section-title">PageSpeed</h2>
          <p className="lr-section-hint">Viteză, acces și SEO</p>
        </div>
        {psi?.scores ? <span className="lr-chip">{strategyLabel}</span> : null}
      </div>

      {error ? (
        <p className="text-sm text-[var(--lr-danger)]" role="alert">
          {error}
        </p>
      ) : null}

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
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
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
  );

  if (embedded) return body;

  return (
    <section className="lr-panel" aria-label="PageSpeed">
      <div className="p-5">{body}</div>
    </section>
  );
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
