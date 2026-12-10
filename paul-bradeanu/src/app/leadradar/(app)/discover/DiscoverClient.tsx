"use client";

import Link from "next/link";
import {
  CheckCircle2,
  ExternalLink,
  Gauge,
  Globe2,
  Loader2,
  MapPin,
  Phone,
  Play,
  Radar,
  Search,
  SkipForward,
  Star,
  Target,
  XCircle,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Select } from "@/components/leadradar/ui/Select";
import {
  DISCOVER_CITIES,
  DISCOVER_PRESETS,
  type PlacesHit,
} from "@/lib/leadradar/places";
import { normalizeWebsiteUrl } from "@/lib/leadradar/phone";
import { pagespeedReportUrl } from "@/lib/leadradar/scoring";

type LogLine = {
  id: string;
  kind: "status" | "query" | "error" | "done" | "psi";
  text: string;
  stage?: string;
};

type PsiScores = {
  performance: number | null;
  accessibility: number | null;
  bestPractices: number | null;
  seo: number | null;
};

type ResultRow = {
  hit: PlacesHit;
  imported: boolean;
  skipped: boolean;
  ignored?: boolean;
  reason?: string;
  score?: number;
  pagespeed?: { scores: PsiScores; url?: string } | null;
};

let logSeq = 0;

export function DiscoverClient({ placesReady }: { placesReady: boolean }) {
  const [presetId, setPresetId] = useState(DISCOVER_PRESETS[0]!.id);
  const [cities, setCities] = useState<string[]>(["Cluj-Napoca"]);
  const [customQuery, setCustomQuery] = useState("");
  const [importToCrm, setImportToCrm] = useState(true);
  const [running, setRunning] = useState(false);
  const [logs, setLogs] = useState<LogLine[]>([]);
  const [results, setResults] = useState<ResultRow[]>([]);
  const [liveStage, setLiveStage] = useState<string | null>(null);
  const [summary, setSummary] = useState<{
    found: number;
    imported: number;
    skipped: number;
    ignored: number;
  } | null>(null);
  const logEndRef = useRef<HTMLDivElement>(null);

  const presetOptions = useMemo(
    () => DISCOVER_PRESETS.map((p) => ({ value: p.id, label: p.label })),
    [],
  );

  const rankedResults = useMemo(
    () =>
      [...results].sort((a, b) => {
        if (a.ignored || a.skipped) return 1;
        if (b.ignored || b.skipped) return -1;
        return (b.score ?? 0) - (a.score ?? 0);
      }),
    [results],
  );

  function toggleCity(city: string) {
    setCities((prev) => {
      if (prev.includes(city)) {
        if (prev.length === 1) return prev;
        return prev.filter((c) => c !== city);
      }
      if (prev.length >= 6) return prev;
      return [...prev, city];
    });
  }

  function pushLog(line: Omit<LogLine, "id">) {
    const entry: LogLine = { ...line, id: `l-${++logSeq}` };
    setLogs((prev) => [...prev.slice(-60), entry]);
    if (line.stage) setLiveStage(line.stage);
    requestAnimationFrame(() => {
      logEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    });
  }

  async function startSearch() {
    if (!placesReady || running) return;
    setRunning(true);
    setLogs([]);
    setResults([]);
    setSummary(null);
    setLiveStage("boot");
    pushLog({ kind: "status", stage: "boot", text: "Conectez la Google Places…" });

    try {
      const res = await fetch("/api/leadradar/discover/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          presetId,
          cities,
          customQuery: customQuery.trim() || undefined,
          importToCrm,
          maxPerQuery: 10,
        }),
      });

      if (!res.ok || !res.body) {
        const data = (await res.json().catch(() => null)) as {
          message?: string;
        } | null;
        pushLog({
          kind: "error",
          text: data?.message ?? `Eroare HTTP ${res.status}`,
        });
        setRunning(false);
        setLiveStage(null);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const chunks = buffer.split("\n\n");
        buffer = chunks.pop() ?? "";
        for (const chunk of chunks) {
          const line = chunk
            .split("\n")
            .map((l) => l.trim())
            .find((l) => l.startsWith("data:"));
          if (!line) continue;
          const raw = line.replace(/^data:\s*/, "");
          try {
            const event = JSON.parse(raw) as {
              type: string;
              message?: string;
              stage?: string;
              query?: string;
              index?: number;
              total?: number;
              found?: number;
              imported?: number | boolean;
              skipped?: boolean | number;
              ignored?: boolean | number;
              reason?: string;
              score?: number;
              hit?: PlacesHit;
              pagespeed?: { scores: PsiScores; url?: string } | null;
            };

            if (event.type === "status" && event.message) {
              const isPsi =
                event.stage === "pagespeed" ||
                /măsor|audit|pagespeed/i.test(event.message);
              pushLog({
                kind: isPsi ? "psi" : "status",
                stage: event.stage,
                text: event.message,
              });
            } else if (event.type === "query_start") {
              pushLog({
                kind: "query",
                stage: "places",
                text: `(${event.index}/${event.total}) ${event.query}`,
              });
            } else if (event.type === "query_done") {
              pushLog({
                kind: "status",
                stage: "places",
                text: `Gata · ${event.found ?? 0} cu contact`,
              });
            } else if (event.type === "hit" && event.hit) {
              setResults((prev) => [
                {
                  hit: event.hit!,
                  imported: Boolean(event.imported),
                  skipped: Boolean(event.skipped),
                  ignored: Boolean(event.ignored),
                  reason: event.reason,
                  score: event.score,
                  pagespeed: event.pagespeed ?? null,
                },
                ...prev,
              ]);
            } else if (event.type === "error" && event.message) {
              pushLog({ kind: "error", text: event.message });
            } else if (event.type === "done") {
              setSummary({
                found: event.found ?? 0,
                imported:
                  typeof event.imported === "number" ? event.imported : 0,
                skipped:
                  typeof event.skipped === "number" ? event.skipped : 0,
                ignored:
                  typeof event.ignored === "number" ? event.ignored : 0,
              });
              setLiveStage("done");
              pushLog({
                kind: "done",
                stage: "done",
                text: `Terminat · ${event.found ?? 0} utile · ${event.imported ?? 0} în CRM · ${event.skipped ?? 0} duplicate · ${event.ignored ?? 0} fără contact`,
              });
            }
          } catch {
            /* ignore bad chunk */
          }
        }
      }
    } catch {
      pushLog({ kind: "error", text: "Conexiunea s-a întrerupt." });
    } finally {
      setRunning(false);
      setLiveStage((s) => (s === "done" ? s : null));
    }
  }

  return (
    <div className="space-y-5">
      {!placesReady ? (
        <div className="lr-panel border-[color-mix(in_srgb,var(--lr-accent)_35%,transparent)] px-4 py-3 text-sm text-[var(--lr-accent-deep)]">
          Pe Vercel lipsește <code>GOOGLE_PLACES_API_KEY</code>. Adaug-o în
          Environment Variables și redeploy.
        </div>
      ) : null}

      <div className="lr-panel relative z-20 grid gap-4 overflow-visible p-4 lg:grid-cols-[1.1fr_1fr]">
        <div className="space-y-3">
          <Select
            label="Tip căutare"
            value={presetId}
            onChange={setPresetId}
            options={presetOptions}
          />
          {presetId === "custom" ? (
            <label className="block space-y-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--lr-muted)]">
                Text liber
              </span>
              <input
                className="lr-input"
                value={customQuery}
                onChange={(e) => setCustomQuery(e.target.value)}
                placeholder="ex. clinică stomatologică"
              />
            </label>
          ) : null}
          <label className="flex items-center gap-2 px-1 text-sm">
            <input
              type="checkbox"
              checked={importToCrm}
              onChange={(e) => setImportToCrm(e.target.checked)}
              className="h-4 w-4 accent-[var(--lr-accent)]"
            />
            Salvează automat în Prospecte (status Nou)
          </label>
          <ul className="lr-discover-rules">
            <li>
              <Target className="h-3.5 w-3.5" aria-hidden />
              <span>
                <strong>Scor mare</strong> = firmă slab digital (fără site sau
                site aiurea)
              </span>
            </li>
            <li>
              <Phone className="h-3.5 w-3.5" aria-hidden />
              <span>
                <strong>Fără telefon/email</strong> → ignorate
              </span>
            </li>
            <li>
              <Gauge className="h-3.5 w-3.5" aria-hidden />
              <span>
                Site-urile trec automat prin <strong>PageSpeed</strong>
              </span>
            </li>
          </ul>
        </div>

        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--lr-muted)]">
            Orașe (max 6)
          </p>
          <div className="flex flex-wrap gap-1.5">
            {DISCOVER_CITIES.map((city) => {
              const on = cities.includes(city);
              return (
                <button
                  key={city}
                  type="button"
                  onClick={() => toggleCity(city)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    on
                      ? "bg-[linear-gradient(145deg,#3ea0ff,#1476ef)] text-white shadow-[0_6px_16px_rgba(37,140,255,0.35)]"
                      : "bg-[var(--lr-chip-bg)] text-[var(--lr-muted)] hover:text-[var(--lr-fg)]"
                  }`}
                >
                  {city}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={startSearch}
          disabled={!placesReady || running}
          className="lr-btn lr-btn-primary disabled:opacity-60"
        >
          <span className="lr-btn-icon" aria-hidden>
            {running ? (
              <Loader2 className="lr-spin h-4 w-4" strokeWidth={2.25} />
            ) : (
              <Play className="h-4 w-4" strokeWidth={2.2} />
            )}
          </span>
          {running ? "Caut…" : "Caută live acum"}
        </button>
        {summary ? (
          <p className="text-sm text-[var(--lr-muted)]">
            {summary.found} utile · {summary.imported} importate ·{" "}
            {summary.skipped} duplicate · {summary.ignored} fără contact
            {summary.imported > 0 ? (
              <>
                {" · "}
                <Link
                  href="/leadradar/leads"
                  className="font-semibold text-[var(--lr-accent-hover)] hover:underline"
                >
                  Vezi Prospecte
                </Link>
              </>
            ) : null}
          </p>
        ) : null}
      </div>

      <div className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
        <section className="lr-panel flex min-h-[300px] flex-col overflow-hidden p-0">
          <header className="flex items-center justify-between gap-3 border-b border-[var(--lr-line-soft)] px-4 py-3">
            <div className="flex items-center gap-2">
              <span className={`lr-live-pulse ${running ? "is-on" : ""}`}>
                <Radar className="h-4 w-4" />
              </span>
              <h2 className="lr-section-title">Live</h2>
            </div>
            {running || liveStage ? (
              <span className="lr-live-stage">
                {stageLabel(liveStage, running)}
              </span>
            ) : null}
          </header>
          <div className="relative flex-1 overflow-hidden">
            {running ? <div className="lr-live-scan" aria-hidden /> : null}
            <div className="lr-no-scroll relative z-[1] max-h-[440px] space-y-2 overflow-y-auto px-3 py-3">
              {logs.length === 0 ? (
                <div className="lr-live-empty">
                  <Search className="h-5 w-5 text-[var(--lr-accent)]" />
                  <p>
                    Alege filtrele și apasă „Caută live acum”. Fluxul apare aici
                    în timp real.
                  </p>
                </div>
              ) : (
                logs.map((line) => (
                  <div
                    key={line.id}
                    className={`lr-live-row lr-live-row--${line.kind}`}
                  >
                    <span className="lr-live-dot" aria-hidden />
                    <p>{line.text}</p>
                  </div>
                ))
              )}
              <div ref={logEndRef} />
            </div>
          </div>
        </section>

        <section className="lr-panel overflow-hidden p-0">
          <header className="border-b border-[var(--lr-line-soft)] px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="lr-section-title">Rezultate</h2>
              {rankedResults.length > 0 ? (
                <span className="text-xs font-semibold tabular-nums text-[var(--lr-accent)]">
                  {rankedResults.filter((r) => !r.ignored && !r.skipped).length}
                </span>
              ) : null}
            </div>
            <p className="lr-section-hint mt-1 flex items-center gap-1.5">
              <Target className="h-3 w-3 text-[var(--lr-accent)]" aria-hidden />
              Scor mare = interes mare
            </p>
          </header>
          <ul className="lr-no-scroll max-h-[440px] space-y-2.5 overflow-y-auto p-3">
            {rankedResults.length === 0 ? (
              <li className="rounded-2xl border border-dashed border-[var(--lr-line)] px-4 py-12 text-center text-sm text-[var(--lr-muted)]">
                Încă nimic — pornește o căutare.
              </li>
            ) : (
              rankedResults.map((row) => (
                <ResultCard
                  key={`${row.hit.placeId}-${row.reason ?? "ok"}`}
                  row={row}
                />
              ))
            )}
          </ul>
        </section>
      </div>
    </div>
  );
}

function stageLabel(stage: string | null, running: boolean): string {
  if (!running && stage === "done") return "Gata";
  if (stage === "pagespeed") return "Audit site";
  if (stage === "places") return "Places";
  if (stage === "boot") return "Conectare";
  if (running) return "În curs";
  return "";
}

function ResultCard({ row }: { row: ResultRow }) {
  const site = normalizeWebsiteUrl(row.hit.website);
  const psi = row.pagespeed?.scores;
  const reportHref = site ? pagespeedReportUrl(site) : null;
  const muted = row.ignored || row.skipped;

  return (
    <li
      className={`lr-discover-card ${muted ? "is-muted" : ""} ${row.imported ? "is-saved" : ""}`}
    >
      <div className="lr-discover-card-media">
        {row.hit.photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={row.hit.photoUrl} alt="" loading="lazy" />
        ) : (
          <div className="lr-discover-card-ph">
            <MapPin className="h-4 w-4" />
            <span>Fără foto</span>
          </div>
        )}
      </div>

      <div className="lr-discover-card-body">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-[0.925rem] font-semibold tracking-[-0.01em]">
              {row.hit.name}
            </p>
            <p className="mt-0.5 truncate text-xs text-[var(--lr-muted)]">
              {row.hit.address ??
                [row.hit.city, row.hit.county].filter(Boolean).join(", ") ??
                "—"}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {typeof row.score === "number" ? (
              <span
                className="lr-discover-score"
                title="Scor oportunitate — mai mare = mai interesant"
              >
                {row.score}
              </span>
            ) : null}
            {row.ignored ? (
              <span title={row.reason ?? "Ignorat"}>
                <XCircle className="h-4 w-4 text-[var(--lr-muted)]" />
              </span>
            ) : row.skipped ? (
              <span title="Duplicat">
                <SkipForward className="h-4 w-4 text-[var(--lr-muted)]" />
              </span>
            ) : row.imported ? (
              <span title="Salvat în CRM">
                <CheckCircle2 className="h-4 w-4 text-[var(--lr-accent)]" />
              </span>
            ) : null}
          </div>
        </div>

        <div className="lr-discover-meta">
          {row.hit.phone ? (
            <span>
              <Phone className="h-3 w-3" /> {row.hit.phone}
            </span>
          ) : null}
          {row.hit.website ? (
            <a href={row.hit.website} target="_blank" rel="noreferrer">
              <Globe2 className="h-3 w-3" /> Site
            </a>
          ) : (
            <span className="is-accent">Fără site</span>
          )}
          {row.hit.mapsUrl ? (
            <a href={row.hit.mapsUrl} target="_blank" rel="noreferrer">
              <ExternalLink className="h-3 w-3" /> Maps
            </a>
          ) : null}
          {row.hit.rating != null ? (
            <span>
              <Star className="h-3 w-3" /> {row.hit.rating.toFixed(1)}
              {row.hit.userRatingCount != null
                ? ` (${row.hit.userRatingCount})`
                : ""}
            </span>
          ) : null}
        </div>

        {psi ? (
          <div className="lr-discover-psi">
            <span className="lr-discover-psi-label">
              <Gauge className="h-3 w-3" /> PSI
            </span>
            <PsiChip label="Perf" value={psi.performance} />
            <PsiChip label="SEO" value={psi.seo} />
            <PsiChip label="A11y" value={psi.accessibility} />
            <PsiChip label="BP" value={psi.bestPractices} />
            {reportHref ? (
              <a
                href={reportHref}
                target="_blank"
                rel="noreferrer"
                className="lr-discover-psi-link"
              >
                Raport
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </li>
  );
}

function PsiChip({
  label,
  value,
}: {
  label: string;
  value: number | null | undefined;
}) {
  const weak = typeof value === "number" && value < 50;
  const strong = typeof value === "number" && value >= 90;
  return (
    <span
      className={`lr-discover-psi-chip ${weak ? "is-weak" : ""} ${strong ? "is-strong" : ""}`}
    >
      <span>{label}</span>
      <strong>{value ?? "—"}</strong>
    </span>
  );
}
