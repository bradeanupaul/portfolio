"use client";

import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { CRM_STATUS_LABELS } from "@/lib/leadradar/crm-status";
import type { Business } from "@/lib/leadradar/types";

export function GlobalSearch() {
  const router = useRouter();
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Business[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/leadradar/businesses");
        const data = (await res.json()) as { ok?: boolean; items?: Business[] };
        if (!cancelled && data.ok && Array.isArray(data.items)) {
          setItems(data.items);
          setLoaded(true);
        }
      } catch {
        /* ignore */
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (needle.length < 1) return [];
    return items
      .filter((b) => {
        const hay = [
          b.name,
          b.city,
          b.county,
          b.email,
          b.phone,
          b.website,
          b.industry,
          ...(b.tags ?? []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return hay.includes(needle);
      })
      .slice(0, 8);
  }, [items, q]);

  function go(id: string) {
    setOpen(false);
    setQ("");
    router.push(`/leadradar/leads/${id}`);
  }

  return (
    <div ref={rootRef} className="relative min-w-0 flex-1 pr-2">
      <label htmlFor={id} className="sr-only">
        Caută prospecte
      </label>
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--lr-muted)]"
          aria-hidden
          strokeWidth={2.1}
        />
        <input
          id={id}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          className="lr-input lr-input-icon !h-9 !pr-9 text-sm"
          placeholder="Caută firmă, oraș, email…"
          autoComplete="off"
        />
        {q ? (
          <button
            type="button"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 lr-icon-btn !h-7 !w-7"
            aria-label="Șterge căutarea"
            onClick={() => setQ("")}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>

      {open && q.trim() ? (
        <div className="absolute left-0 right-0 top-[calc(100%+0.4rem)] z-30 overflow-hidden rounded-2xl border border-[var(--lr-line-soft)] bg-[var(--lr-bg-raised)] shadow-[var(--lr-shadow-lg)]">
          {!loaded ? (
            <p className="px-4 py-3 text-sm text-[var(--lr-muted)]">Se încarcă…</p>
          ) : results.length === 0 ? (
            <p className="px-4 py-3 text-sm text-[var(--lr-muted)]">
              Nimic găsit pentru „{q.trim()}”
            </p>
          ) : (
            <ul className="max-h-72 overflow-y-auto py-1">
              {results.map((b) => (
                <li key={b.id}>
                  <button
                    type="button"
                    className="flex w-full items-start justify-between gap-3 px-4 py-2.5 text-left hover:bg-[var(--lr-accent-soft)]"
                    onClick={() => go(b.id)}
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">
                        {b.name}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-[var(--lr-muted)]">
                        {[b.city, b.county].filter(Boolean).join(", ") || "—"}
                        {" · "}
                        {CRM_STATUS_LABELS[b.crmStatus]}
                      </span>
                    </span>
                    <span className="lr-chip shrink-0 tabular-nums">
                      {b.score ?? 0}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}
