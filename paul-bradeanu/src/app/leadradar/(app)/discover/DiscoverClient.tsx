"use client";

import Link from "next/link";
import {
  CheckCircle2,
  ExternalLink,
  Globe2,
  Loader2,
  Phone,
  Play,
  Radar,
  SkipForward,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Select } from "@/components/leadradar/ui/Select";
import {
  DISCOVER_CITIES,
  DISCOVER_PRESETS,
  type PlacesHit,
} from "@/lib/leadradar/places";

type LogLine =
  | { kind: "status"; text: string }
  | { kind: "query"; text: string }
  | { kind: "error"; text: string }
  | { kind: "done"; text: string };

type ResultRow = {
  hit: PlacesHit;
  imported: boolean;
  skipped: boolean;
};

export function DiscoverClient({ placesReady }: { placesReady: boolean }) {
  const [presetId, setPresetId] = useState(DISCOVER_PRESETS[0]!.id);
  const [cities, setCities] = useState<string[]>(["Cluj-Napoca"]);
  const [customQuery, setCustomQuery] = useState("");
  const [importToCrm, setImportToCrm] = useState(true);
  const [running, setRunning] = useState(false);
  const [logs, setLogs] = useState<LogLine[]>([]);
  const [results, setResults] = useState<ResultRow[]>([]);
  const [summary, setSummary] = useState<{
    found: number;
    imported: number;
    skipped: number;
  } | null>(null);
  const logEndRef = useRef<HTMLDivElement>(null);

  const presetOptions = useMemo(
    () => DISCOVER_PRESETS.map((p) => ({ value: p.id, label: p.label })),
    [],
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

  function pushLog(line: LogLine) {
    setLogs((prev) => [...prev.slice(-80), line]);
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
    pushLog({ kind: "status", text: "Conectez la Google Places…" });

    try {
      const res = await fetch("/api/leadradar/discover/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          presetId,
          cities,
          customQuery: customQuery.trim() || undefined,
          importToCrm,
          maxPerQuery: 12,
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
              query?: string;
              index?: number;
              total?: number;
              found?: number;
              imported?: number;
              skipped?: boolean | number;
              hit?: PlacesHit;
              queries?: number;
            };

            if (event.type === "status" && event.message) {
              pushLog({ kind: "status", text: event.message });
            } else if (event.type === "query_start") {
              pushLog({
                kind: "query",
                text: `(${event.index}/${event.total}) Caut: ${event.query}`,
              });
            } else if (event.type === "query_done") {
              pushLog({
                kind: "status",
                text: `Gata „${event.query}” · ${event.found ?? 0} rezultate noi`,
              });
            } else if (event.type === "hit" && event.hit) {
              setResults((prev) => [
                {
                  hit: event.hit!,
                  imported: Boolean(event.imported),
                  skipped: Boolean(event.skipped),
                },
                ...prev,
              ]);
            } else if (event.type === "error" && event.message) {
              pushLog({ kind: "error", text: event.message });
            } else if (event.type === "done") {
              setSummary({
                found: event.found ?? 0,
                imported: typeof event.imported === "number" ? event.imported : 0,
                skipped:
                  typeof event.skipped === "number" ? event.skipped : 0,
              });
              pushLog({
                kind: "done",
                text: `Terminat · ${event.found ?? 0} găsite · ${event.imported ?? 0} în CRM · ${event.skipped ?? 0} sărite`,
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
    }
  }

  return (
    <div className="space-y-5">
      {!placesReady ? (
        <div className="lr-panel border-[color-mix(in_srgb,var(--lr-danger)_35%,transparent)] px-4 py-3 text-sm text-[var(--lr-danger)]">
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
          {running ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <Play className="h-4 w-4" aria-hidden strokeWidth={2.2} />
          )}
          {running ? "Caut acum…" : "Caută live acum"}
        </button>
        {summary ? (
          <p className="text-sm text-[var(--lr-muted)]">
            {summary.found} găsite · {summary.imported} importate ·{" "}
            {summary.skipped} duplicate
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

      <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="lr-panel flex min-h-[280px] flex-col overflow-hidden p-0">
          <header className="flex items-center gap-2 border-b border-[var(--lr-line-soft)] px-4 py-3">
            <Radar className="h-4 w-4 text-[var(--lr-accent-hover)]" />
            <h2 className="lr-section-title">Live</h2>
          </header>
          <div className="lr-no-scroll max-h-[420px] flex-1 space-y-1.5 overflow-y-auto px-3 py-3 font-mono text-[12px] leading-relaxed">
            {logs.length === 0 ? (
              <p className="px-1 text-[var(--lr-muted)]">
                Alege filtrele și apasă „Caută live acum”. Vezi aici fiecare
                interogare în timp real.
              </p>
            ) : (
              logs.map((line, i) => (
                <p
                  key={`${i}-${line.text.slice(0, 24)}`}
                  className={
                    line.kind === "error"
                      ? "text-[var(--lr-danger)]"
                      : line.kind === "done"
                        ? "font-semibold text-[var(--lr-ok)]"
                        : line.kind === "query"
                          ? "text-[var(--lr-accent-hover)]"
                          : "text-[var(--lr-muted)]"
                  }
                >
                  {line.text}
                </p>
              ))
            )}
            <div ref={logEndRef} />
          </div>
        </section>

        <section className="lr-panel overflow-hidden p-0">
          <header className="border-b border-[var(--lr-line-soft)] px-4 py-3">
            <h2 className="lr-section-title">Rezultate</h2>
            <p className="lr-section-hint">
              Apar pe măsură ce Places răspunde
            </p>
          </header>
          <ul className="lr-no-scroll max-h-[420px] space-y-2 overflow-y-auto p-3">
            {results.length === 0 ? (
              <li className="rounded-2xl border border-dashed border-[var(--lr-line)] px-4 py-10 text-center text-sm text-[var(--lr-muted)]">
                Încă nimic — pornește o căutare.
              </li>
            ) : (
              results.map((row) => (
                <li
                  key={`${row.hit.placeId}-${row.skipped ? "s" : "n"}`}
                  className="lr-soft-row overflow-hidden p-0"
                >
                  <div className="flex items-stretch gap-0">
                    {row.hit.photoUrl ? (
                      <div className="relative w-[88px] shrink-0 self-stretch overflow-hidden bg-[var(--lr-chip-bg)] sm:w-[104px]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={row.hit.photoUrl}
                          alt=""
                          className="h-full w-full object-cover"
                          loading="lazy"
                        />
                      </div>
                    ) : (
                      <div className="flex w-[72px] shrink-0 items-center justify-center bg-[var(--lr-chip-bg)] text-[10px] font-semibold uppercase tracking-[0.08em] text-[var(--lr-muted)] sm:w-[88px]">
                        Fără foto
                      </div>
                    )}
                    <div className="min-w-0 flex-1 px-3.5 py-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">
                            {row.hit.name}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-[var(--lr-muted)]">
                            {row.hit.address ??
                              [row.hit.city, row.hit.county]
                                .filter(Boolean)
                                .join(", ") ??
                              "—"}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-[var(--lr-muted)]">
                            {row.hit.phone ? (
                              <span className="inline-flex items-center gap-1">
                                <Phone className="h-3 w-3" /> {row.hit.phone}
                              </span>
                            ) : null}
                            {row.hit.website ? (
                              <a
                                href={row.hit.website}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-[var(--lr-accent-hover)] hover:underline"
                              >
                                <Globe2 className="h-3 w-3" /> Site
                              </a>
                            ) : null}
                            {row.hit.mapsUrl ? (
                              <a
                                href={row.hit.mapsUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 hover:underline"
                              >
                                <ExternalLink className="h-3 w-3" /> Maps
                              </a>
                            ) : null}
                            {row.hit.rating != null ? (
                              <span>
                                ★ {row.hit.rating.toFixed(1)}
                                {row.hit.userRatingCount != null
                                  ? ` (${row.hit.userRatingCount})`
                                  : ""}
                              </span>
                            ) : null}
                          </div>
                        </div>
                        <span className="shrink-0">
                          {row.skipped ? (
                            <span title="Duplicat / deja în CRM">
                              <SkipForward className="h-4 w-4 text-[var(--lr-muted)]" />
                            </span>
                          ) : row.imported ? (
                            <span title="Salvat în CRM">
                              <CheckCircle2 className="h-4 w-4 text-[var(--lr-ok)]" />
                            </span>
                          ) : null}
                        </span>
                      </div>
                    </div>
                  </div>
                </li>
              ))
            )}
          </ul>
        </section>
      </div>
    </div>
  );
}
