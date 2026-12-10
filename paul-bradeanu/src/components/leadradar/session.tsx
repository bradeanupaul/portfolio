"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { DISCOVER_PRESETS, type PlacesHit } from "@/lib/leadradar/places";
import type { CrmStatus } from "@/lib/leadradar/crm-status";

export type DiscoverLogLine = {
  id: string;
  kind: "status" | "query" | "error" | "done" | "psi";
  text: string;
  stage?: string;
};

export type DiscoverPsiScores = {
  performance: number | null;
  accessibility: number | null;
  bestPractices: number | null;
  seo: number | null;
};

export type DiscoverResultRow = {
  hit: PlacesHit;
  imported: boolean;
  skipped: boolean;
  ignored?: boolean;
  reason?: string;
  score?: number;
  pagespeed?: { scores: DiscoverPsiScores; url?: string } | null;
};

export type DiscoverSummary = {
  found: number;
  imported: number;
  skipped: number;
  ignored: number;
};

export type DiscoverLimit = 10 | 20 | 40 | 60;

type DiscoverSession = {
  presetId: string;
  cities: string[];
  customQuery: string;
  importToCrm: boolean;
  maxPerQuery: DiscoverLimit;
  running: boolean;
  logs: DiscoverLogLine[];
  results: DiscoverResultRow[];
  liveStage: string | null;
  summary: DiscoverSummary | null;
  setPresetId: (v: string) => void;
  setCities: (v: string[] | ((prev: string[]) => string[])) => void;
  setCustomQuery: (v: string) => void;
  setImportToCrm: (v: boolean) => void;
  setMaxPerQuery: (v: DiscoverLimit) => void;
  toggleCity: (city: string) => void;
  startSearch: (placesReady: boolean) => Promise<void>;
  clearResults: () => void;
};

export type LeadsWebsiteFilter = "all" | "with" | "without";
export type LeadsScoreFilter = "all" | "high" | "mid" | "low";
export type LeadsSort =
  | "score-desc"
  | "score-asc"
  | "name"
  | "updated";

type LeadsSession = {
  query: string;
  statusFilter: CrmStatus | "all";
  cityFilter: string;
  websiteFilter: LeadsWebsiteFilter;
  scoreFilter: LeadsScoreFilter;
  sort: LeadsSort;
  setQuery: (v: string) => void;
  setStatusFilter: (v: CrmStatus | "all") => void;
  setCityFilter: (v: string) => void;
  setWebsiteFilter: (v: LeadsWebsiteFilter) => void;
  setScoreFilter: (v: LeadsScoreFilter) => void;
  setSort: (v: LeadsSort) => void;
};

type CostsSession = {
  action: string;
  model: string;
  from: string;
  to: string;
  setAction: (v: string) => void;
  setModel: (v: string) => void;
  setFrom: (v: string) => void;
  setTo: (v: string) => void;
};

type LeadRadarSessionValue = {
  discover: DiscoverSession;
  leads: LeadsSession;
  costs: CostsSession;
};

const LeadRadarSessionContext = createContext<LeadRadarSessionValue | null>(
  null,
);

let logSeq = 0;

export function LeadRadarSessionProvider({ children }: { children: ReactNode }) {
  const [presetId, setPresetId] = useState(DISCOVER_PRESETS[0]!.id);
  const [cities, setCities] = useState<string[]>(["Cluj-Napoca"]);
  const [customQuery, setCustomQuery] = useState("");
  const [importToCrm, setImportToCrm] = useState(true);
  const [maxPerQuery, setMaxPerQuery] = useState<DiscoverLimit>(40);
  const [running, setRunning] = useState(false);
  const [logs, setLogs] = useState<DiscoverLogLine[]>([]);
  const [results, setResults] = useState<DiscoverResultRow[]>([]);
  const [liveStage, setLiveStage] = useState<string | null>(null);
  const [summary, setSummary] = useState<DiscoverSummary | null>(null);

  const [leadsQuery, setLeadsQuery] = useState("");
  const [leadsStatus, setLeadsStatus] = useState<CrmStatus | "all">("all");
  const [leadsCity, setLeadsCity] = useState("all");
  const [leadsWebsite, setLeadsWebsite] =
    useState<LeadsWebsiteFilter>("all");
  const [leadsScore, setLeadsScore] = useState<LeadsScoreFilter>("all");
  const [leadsSort, setLeadsSort] = useState<LeadsSort>("score-desc");

  const [costsAction, setCostsAction] = useState("all");
  const [costsModel, setCostsModel] = useState("all");
  const [costsFrom, setCostsFrom] = useState("");
  const [costsTo, setCostsTo] = useState("");

  const abortRef = useRef<AbortController | null>(null);
  const filtersRef = useRef({
    presetId,
    cities,
    customQuery,
    importToCrm,
    maxPerQuery,
  });
  filtersRef.current = {
    presetId,
    cities,
    customQuery,
    importToCrm,
    maxPerQuery,
  };

  const pushLog = useCallback((line: Omit<DiscoverLogLine, "id">) => {
    const entry: DiscoverLogLine = { ...line, id: `l-${++logSeq}` };
    setLogs((prev) => [...prev.slice(-60), entry]);
    if (line.stage) setLiveStage(line.stage);
  }, []);

  const toggleCity = useCallback((city: string) => {
    setCities((prev) => {
      if (prev.includes(city)) {
        if (prev.length === 1) return prev;
        return prev.filter((c) => c !== city);
      }
      if (prev.length >= 8) return prev;
      return [...prev, city];
    });
  }, []);

  const clearResults = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setRunning(false);
    setLogs([]);
    setResults([]);
    setSummary(null);
    setLiveStage(null);
  }, []);

  const startSearch = useCallback(
    async (placesReady: boolean) => {
      if (!placesReady) return;
      if (abortRef.current) {
        abortRef.current.abort();
      }
      const ac = new AbortController();
      abortRef.current = ac;

      const {
        presetId: p,
        cities: c,
        customQuery: q,
        importToCrm: imp,
        maxPerQuery: limit,
      } = filtersRef.current;

      setRunning(true);
      setLogs([]);
      setResults([]);
      setSummary(null);
      setLiveStage("boot");
      pushLog({
        kind: "status",
        stage: "boot",
        text: `Conectez la Google Places… (max ${limit} noi / interogare)`,
      });

      try {
        const res = await fetch("/api/leadradar/discover/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: ac.signal,
          body: JSON.stringify({
            presetId: p,
            cities: c,
            customQuery: q.trim() || undefined,
            importToCrm: imp,
            maxPerQuery: limit,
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
          if (ac.signal.aborted) break;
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
                pagespeed?: {
                  scores: DiscoverPsiScores;
                  url?: string;
                } | null;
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
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          pushLog({
            kind: "status",
            text: "Căutare oprită.",
          });
        } else {
          pushLog({ kind: "error", text: "Conexiunea s-a întrerupt." });
        }
      } finally {
        if (abortRef.current === ac) {
          abortRef.current = null;
          setRunning(false);
          setLiveStage((s) => (s === "done" ? s : null));
        }
      }
    },
    [pushLog],
  );

  const value = useMemo<LeadRadarSessionValue>(
    () => ({
      discover: {
        presetId,
        cities,
        customQuery,
        importToCrm,
        maxPerQuery,
        running,
        logs,
        results,
        liveStage,
        summary,
        setPresetId,
        setCities,
        setCustomQuery,
        setImportToCrm,
        setMaxPerQuery,
        toggleCity,
        startSearch,
        clearResults,
      },
      leads: {
        query: leadsQuery,
        statusFilter: leadsStatus,
        cityFilter: leadsCity,
        websiteFilter: leadsWebsite,
        scoreFilter: leadsScore,
        sort: leadsSort,
        setQuery: setLeadsQuery,
        setStatusFilter: setLeadsStatus,
        setCityFilter: setLeadsCity,
        setWebsiteFilter: setLeadsWebsite,
        setScoreFilter: setLeadsScore,
        setSort: setLeadsSort,
      },
      costs: {
        action: costsAction,
        model: costsModel,
        from: costsFrom,
        to: costsTo,
        setAction: setCostsAction,
        setModel: setCostsModel,
        setFrom: setCostsFrom,
        setTo: setCostsTo,
      },
    }),
    [
      presetId,
      cities,
      customQuery,
      importToCrm,
      maxPerQuery,
      running,
      logs,
      results,
      liveStage,
      summary,
      toggleCity,
      startSearch,
      clearResults,
      leadsQuery,
      leadsStatus,
      leadsCity,
      leadsWebsite,
      leadsScore,
      leadsSort,
      costsAction,
      costsModel,
      costsFrom,
      costsTo,
    ],
  );

  return (
    <LeadRadarSessionContext.Provider value={value}>
      {children}
    </LeadRadarSessionContext.Provider>
  );
}

export function useLeadRadarSession(): LeadRadarSessionValue {
  const ctx = useContext(LeadRadarSessionContext);
  if (!ctx) {
    throw new Error("useLeadRadarSession must be used within provider");
  }
  return ctx;
}

export function useDiscoverSession(): DiscoverSession {
  return useLeadRadarSession().discover;
}

export function useLeadsSession(): LeadsSession {
  return useLeadRadarSession().leads;
}

export function useCostsSession(): CostsSession {
  return useLeadRadarSession().costs;
}
