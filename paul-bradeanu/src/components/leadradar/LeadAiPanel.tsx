"use client";

import {
  Ban,
  CheckCircle2,
  Kanban,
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
import { CRM_STATUS_LABELS, type CrmStatus } from "@/lib/leadradar/crm-status";
import { whatsAppUrl } from "@/lib/leadradar/phone";
import type { Business } from "@/lib/leadradar/types";

type LeadAiPanelProps = {
  lead: Business;
  outreachReady: boolean;
};

export function LeadAiPanel({ lead, outreachReady }: LeadAiPanelProps) {
  const router = useRouter();
  const cachedOutreach = lead.metadata?.outreach as
    | {
        channel?: string;
        text?: string;
        costUsd?: string;
        warnings?: string[];
        mode?: string;
      }
    | undefined;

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

  const [msgPending, setMsgPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warnings, setWarnings] = useState<string[]>(
    cachedOutreach?.warnings ?? [],
  );
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState<string>(cachedOutreach?.text ?? "");
  const [lastMode, setLastMode] = useState<string | null>(
    cachedOutreach?.mode ?? null,
  );
  const [history, setHistory] = useState<string[]>(
    cachedOutreach?.text ? [cachedOutreach.text] : [],
  );
  const [crmStatus, setCrmStatus] = useState<CrmStatus>(lead.crmStatus);
  const [markPending, setMarkPending] = useState<
    Extract<CrmStatus, "contactat" | "indisponibil"> | null
  >(null);
  const copiedTimer = useRef<number | null>(null);

  useEffect(() => {
    setCrmStatus(lead.crmStatus);
  }, [lead.crmStatus]);

  useEffect(() => {
    return () => {
      if (copiedTimer.current != null) window.clearTimeout(copiedTimer.current);
    };
  }, []);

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

  async function markStatus(next: Extract<CrmStatus, "contactat" | "indisponibil">) {
    if (crmStatus === next || markPending) return;
    setMarkPending(next);
    setError(null);
    try {
      const res = await fetch(`/api/leadradar/businesses/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ crmStatus: next }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !data.ok) {
        setError(
          data.message ??
            `Nu am putut muta leadul la ${CRM_STATUS_LABELS[next]}.`,
        );
        return;
      }
      setCrmStatus(next);
      router.refresh();
    } catch {
      setError("Rețeaua a eșuat la actualizarea statusului.");
    } finally {
      setMarkPending(null);
    }
  }

  const alreadyContacted = crmStatus === "contactat";
  const alreadyUnavailable = crmStatus === "indisponibil";
  const statusBusy = markPending != null;

  const mapsUrl = useMemo(() => {
    const raw = lead.metadata?.mapsUrl;
    return typeof raw === "string" && /^https?:\/\//i.test(raw) ? raw : null;
  }, [lead.metadata]);

  const waUrl = useMemo(() => {
    if (!message.trim()) return whatsAppUrl(lead.phone);
    const forChat = message.replace(/^Subiect:\s*.+\n+/i, "").trim();
    return whatsAppUrl(lead.phone, forChat);
  }, [lead.phone, message]);

  return (
    <section className="lr-panel relative z-10" aria-label="Mesaj outreach">
      <header className="flex flex-wrap items-start justify-between gap-3 px-5 pb-4 pt-5">
        <div>
          <h2 className="lr-section-title">Mesaj outreach</h2>
          <p className="lr-section-hint">
            Draft Paul Brădeanu ·{" "}
            {lastMode ? `ultimul: ${lastMode}` : "fără draft"}
          </p>
        </div>
        {error ? (
          <p className="text-sm text-[var(--lr-danger)]" role="alert">
            {error}
          </p>
        ) : null}
      </header>

      <div className="space-y-4 border-t border-[var(--lr-line-soft)] px-5 py-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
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

        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div className="space-y-3">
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

            <div className="lr-outreach-toggles lr-outreach-toggles-wide">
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
          </div>

          <div className="lr-result min-h-0">
            {message ? (
              <div className="lr-readout h-full">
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
                            setHistory((h) => [
                              prev,
                              ...h.filter((t) => t !== prev),
                            ]);
                          }
                        }}
                      >
                        Versiunea anterioară
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={copyMessage}
                      className="lr-text-btn"
                    >
                      {copied ? "Copiat" : "Copiază"}
                    </button>
                  </div>
                </div>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={18}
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
                      Adaugă un telefon pe lead ca să deschizi WhatsApp cu
                      mesajul.
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => void markStatus("contactat")}
                    disabled={alreadyContacted || statusBusy}
                    className="lr-btn lr-btn-ghost disabled:opacity-70"
                    title="Mută leadul în coloana Contactat din pipeline"
                  >
                    {markPending === "contactat" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : alreadyContacted ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <Kanban className="h-4 w-4" />
                    )}
                    {alreadyContacted
                      ? "Deja în Contactat"
                      : markPending === "contactat"
                        ? "Mut…"
                        : "Mută la Contactat"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void markStatus("indisponibil")}
                    disabled={alreadyUnavailable || statusBusy}
                    className="lr-btn lr-btn-ghost disabled:opacity-70"
                    title="Mută leadul în coloana Indisponibil din pipeline"
                  >
                    {markPending === "indisponibil" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : alreadyUnavailable ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <Ban className="h-4 w-4" />
                    )}
                    {alreadyUnavailable
                      ? "Deja Indisponibil"
                      : markPending === "indisponibil"
                        ? "Mut…"
                        : "Mută la Indisponibil"}
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-sm leading-relaxed text-[var(--lr-muted)]">
                Generează un draft (cu sau fără AI), apoi editează înainte să
                copiezi. Mesajul apare aici, pe lățime mare.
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
