"use client";

import {
  ExternalLink,
  Gauge,
  Loader2,
  MapPin,
  MessageCircle,
  Sparkles,
  Wand2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Select } from "@/components/leadradar/ui/Select";
import type {
  Addressing,
  MessageLength,
  MessageTone,
  MessageType,
  OutreachChannel,
} from "@/lib/leadradar/outreach";
import { normalizeWebsiteUrl, whatsAppUrl } from "@/lib/leadradar/phone";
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
    | {
        channel?: string;
        text?: string;
        costUsd?: string;
        warnings?: string[];
        mode?: string;
      }
    | undefined;

  const [strategy, setStrategy] = useState<"mobile" | "desktop">(
    cachedPsi?.strategy === "desktop" ? "desktop" : "mobile",
  );
  const [channel, setChannel] = useState<OutreachChannel>(
    initialChannel(cachedOutreach?.channel),
  );
  const [length, setLength] = useState<MessageLength>("standard");
  const [tone, setTone] = useState<MessageTone>("friendly_professional");
  const [addressing, setAddressing] = useState<Addressing>("auto");
  const [messageType, setMessageType] =
    useState<MessageType>("initial_introduction");
  const [includePricing, setIncludePricing] = useState(true);
  const [includePortfolio, setIncludePortfolio] = useState(true);
  const [includeDemo, setIncludeDemo] = useState(false);
  const [includeEmoji, setIncludeEmoji] = useState(false);
  const [includeMetrics, setIncludeMetrics] = useState(false);
  const [customObservation, setCustomObservation] = useState("");
  const [customInstruction, setCustomInstruction] = useState("");

  const [psiPending, setPsiPending] = useState(false);
  const [msgPending, setMsgPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>(
    cachedOutreach?.warnings ?? [],
  );
  const [copied, setCopied] = useState(false);
  const [psi, setPsi] = useState<PsiPayload | null>(cachedPsi ?? null);
  const [aiSummary, setAiSummary] = useState<string | null>(
    cachedPsi?.aiSummary ?? null,
  );
  const [message, setMessage] = useState<string>(cachedOutreach?.text ?? "");
  const [lastMode, setLastMode] = useState<string | null>(
    cachedOutreach?.mode ?? null,
  );
  const [history, setHistory] = useState<string[]>(
    cachedOutreach?.text ? [cachedOutreach.text] : [],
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

  function payload(useAi: boolean, forceRegenerate: boolean) {
    return {
      channel,
      length,
      tone,
      addressing,
      messageType,
      includeAccessiblePricing: includePricing,
      includeIndependentNote: includePricing,
      includePortfolio,
      includeDemoLink: includeDemo,
      includeEmoji,
      includeTechnicalMetrics: includeMetrics,
      customObservation: customObservation.trim() || undefined,
      customInstruction: customInstruction.trim() || undefined,
      useAi,
      forceRegenerate,
    };
  }

  async function runOutreach(useAi: boolean, forceRegenerate = true) {
    if (useAi && !outreachReady) return;
    setMsgPending(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/leadradar/businesses/${lead.id}/ai/outreach`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload(useAi, forceRegenerate)),
        },
      );
      const data = (await res.json()) as {
        ok?: boolean;
        message?: string;
        text?: string;
        warnings?: string[];
        mode?: string;
        cached?: boolean;
      };
      if (!res.ok || !data.ok) {
        setError(data.message ?? "Generarea mesajului a eșuat.");
        return;
      }
      const next = data.text ?? "";
      setMessage(next);
      setWarnings(data.warnings ?? []);
      setLastMode(
        data.cached ? "cached" : (data.mode ?? (useAi ? "ai" : "deterministic")),
      );
      setHistory((prev) => {
        if (!next) return prev;
        const merged = [next, ...prev.filter((t) => t !== next)];
        return merged.slice(0, 6);
      });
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

  const mapsUrl = useMemo(() => {
    const raw = lead.metadata?.mapsUrl;
    return typeof raw === "string" && /^https?:\/\//i.test(raw) ? raw : null;
  }, [lead.metadata]);

  const waUrl = useMemo(() => {
    if (!message.trim()) return whatsAppUrl(lead.phone);
    const forChat = message.replace(/^Subiect:\s*.+\n+/i, "").trim();
    return whatsAppUrl(lead.phone, forChat);
  }, [lead.phone, message]);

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
          PageSpeed + mesaj outreach (Paul Brădeanu) — draft editabil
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
            <p className="lr-section-hint">
              Draft personalizat · {lastMode ? `ultimul: ${lastMode}` : "fără draft"}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Select
              label="Canal"
              value={channel}
              onChange={(v) => setChannel(v as OutreachChannel)}
              options={[
                { value: "whatsapp", label: "WhatsApp" },
                { value: "email", label: "Email" },
                { value: "call", label: "Script apel" },
              ]}
            />
            <Select
              label="Lungime"
              value={length}
              onChange={(v) => setLength(v as MessageLength)}
              options={[
                { value: "short", label: "Scurt (80–120)" },
                { value: "standard", label: "Standard (140–210)" },
                { value: "detailed", label: "Detaliat (210–280)" },
              ]}
            />
            <Select
              label="Ton"
              value={tone}
              onChange={(v) => setTone(v as MessageTone)}
              options={[
                {
                  value: "friendly_professional",
                  label: "Prietenos & profesionist",
                },
                { value: "professional", label: "Profesional" },
                { value: "relaxed", label: "Relaxat" },
                { value: "formal", label: "Formal" },
              ]}
            />
            <Select
              label="Adresare"
              value={addressing}
              onChange={(v) => setAddressing(v as Addressing)}
              options={[
                { value: "auto", label: "Automat" },
                { value: "formal", label: "Dumneavoastră" },
                { value: "informal", label: "Voi" },
              ]}
            />
          </div>

          <Select
            label="Tip mesaj"
            value={messageType}
            onChange={(v) => setMessageType(v as MessageType)}
            options={[
              { value: "initial_introduction", label: "Mesaj de prezentare" },
              {
                value: "no_website",
                label: "Fără website identificat",
              },
              { value: "modernization", label: "Propunere modernizare" },
              { value: "audit_based", label: "Bazat pe audit" },
              {
                value: "direct_booking",
                label: "Rezervări directe",
              },
              { value: "follow_up", label: "Follow-up" },
              { value: "offer_intro", label: "Intro ofertă" },
            ]}
          />

          <div className="lr-outreach-toggles">
            <Toggle
              label="Prețuri accesibile / independent"
              checked={includePricing}
              onChange={setIncludePricing}
            />
            <Toggle
              label="Include portofoliu"
              checked={includePortfolio}
              onChange={setIncludePortfolio}
            />
            <Toggle
              label="Include demo relevant"
              checked={includeDemo}
              onChange={setIncludeDemo}
            />
            <Toggle
              label="Emoji (opțional)"
              checked={includeEmoji}
              onChange={setIncludeEmoji}
            />
            <Toggle
              label="Menționează metrici tehnice"
              checked={includeMetrics}
              onChange={setIncludeMetrics}
            />
          </div>

          <label className="block space-y-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--lr-muted)]">
              Observație personală (opțional)
            </span>
            <textarea
              value={customObservation}
              onChange={(e) => setCustomObservation(e.target.value)}
              rows={2}
              className="lr-input min-h-[4rem] resize-y py-2.5"
              placeholder="ex. Am văzut că meniul e doar pe Facebook…"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--lr-muted)]">
              Instrucțiune extra pentru AI
            </span>
            <textarea
              value={customInstruction}
              onChange={(e) => setCustomInstruction(e.target.value)}
              rows={2}
              className="lr-input min-h-[4rem] resize-y py-2.5"
              placeholder="ex. Nu menționa Glovo; accent pe meniu."
            />
          </label>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => void runOutreach(false, true)}
              disabled={msgPending}
              className="lr-btn lr-btn-ghost w-full disabled:opacity-60"
            >
              <Wand2 className="h-4 w-4" />
              Generează fără AI
            </button>
            <button
              type="button"
              onClick={() => void runOutreach(true, true)}
              disabled={!outreachReady || msgPending}
              className="lr-btn lr-btn-primary w-full disabled:opacity-60"
            >
              {msgPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {msgPending ? "Generez…" : "Generează cu AI"}
            </button>
          </div>
          {!outreachReady ? (
            <p className="text-xs text-[var(--lr-warn)]">
              GEMINI_API_KEY_OUTREACH lipsește — poți folosi generarea fără AI.
            </p>
          ) : (
            <p className="text-xs text-[var(--lr-muted)]">
              AI consumă tokeni Gemini. Generarea fără AI e gratuită.
            </p>
          )}

          {warnings.length > 0 ? (
            <ul className="space-y-1 text-xs text-[var(--lr-warn)]">
              {warnings.map((w) => (
                <li key={w}>• {w}</li>
              ))}
            </ul>
          ) : null}

          <div className="lr-result">
            {message ? (
              <div className="lr-readout">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="lr-result-label">Mesaj (editabil)</p>
                  <div className="flex flex-wrap gap-2">
                    {history.length > 1 ? (
                      <button
                        type="button"
                        className="lr-text-btn"
                        onClick={() => {
                          const prev = history[1];
                          if (prev) {
                            setMessage(prev);
                            setHistory((h) => [prev, ...h.filter((t) => t !== prev)]);
                          }
                        }}
                      >
                        Versiunea anterioară
                      </button>
                    ) : null}
                    <button type="button" onClick={copyMessage} className="lr-text-btn">
                      {copied ? "Copiat" : "Copiază"}
                    </button>
                  </div>
                </div>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={14}
                  className="lr-outreach-editor"
                />
                <div className="mt-3 flex flex-wrap gap-2">
                  {mapsUrl ? (
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="lr-btn lr-btn-ghost"
                    >
                      <MapPin className="h-4 w-4" />
                      Deschide pe Google Maps
                    </a>
                  ) : null}
                  {waUrl ? (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="lr-btn lr-btn-primary"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Deschide în WhatsApp
                    </a>
                  ) : lead.phone?.trim() ? null : (
                    <span className="text-xs text-[var(--lr-muted)]">
                      Adaugă un telefon pe lead ca să deschizi WhatsApp cu mesajul.
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-sm leading-relaxed text-[var(--lr-muted)]">
                Generează un draft (cu sau fără AI), apoi editează înainte să
                copiezi.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2 text-sm">
      <input
        type="checkbox"
        className="h-4 w-4 accent-[var(--lr-accent)]"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      {label}
    </label>
  );
}

function initialChannel(value: string | undefined): OutreachChannel {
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
