"use client";

import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import {
  POPULAR_CITIES,
  ROMANIA_CITIES,
} from "@/lib/leadradar/romania-cities";

type CityPickerProps = {
  value: string[];
  onToggle: (city: string) => void;
  max?: number;
};

function norm(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

export function CityPicker({ value, onToggle, max = 8 }: CityPickerProps) {
  const [q, setQ] = useState("");

  const matches = useMemo(() => {
    const needle = norm(q.trim());
    if (!needle) return [];
    return ROMANIA_CITIES.filter((c) => norm(c).includes(needle)).slice(0, 40);
  }, [q]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--lr-muted)]">
          Orașe (max {max}) · {ROMANIA_CITIES.length} în listă
        </p>
        <span className="text-xs tabular-nums text-[var(--lr-muted)]">
          {value.length}/{max}
        </span>
      </div>

      {value.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {value.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => onToggle(city)}
              className="inline-flex items-center gap-1 rounded-full bg-[linear-gradient(145deg,#3ea0ff,#1476ef)] px-3 py-1.5 text-xs font-semibold text-white shadow-[0_6px_16px_rgba(37,140,255,0.35)]"
            >
              {city}
              <X className="h-3 w-3 opacity-80" strokeWidth={2.4} />
            </button>
          ))}
        </div>
      ) : null}

      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--lr-muted)]"
          aria-hidden
          strokeWidth={2.1}
        />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Caută orice oraș din România…"
          className="lr-input lr-input-icon"
        />
      </div>

      {q.trim() ? (
        <div className="lr-city-results">
          {matches.length === 0 ? (
            <p className="px-1 py-2 text-sm text-[var(--lr-muted)]">
              Niciun oraș pentru „{q.trim()}”.
            </p>
          ) : (
            matches.map((city) => {
              const on = value.includes(city);
              const full = !on && value.length >= max;
              return (
                <button
                  key={city}
                  type="button"
                  disabled={full}
                  onClick={() => onToggle(city)}
                  className={`lr-city-result ${on ? "is-on" : ""}`}
                >
                  {city}
                  <span>{on ? "Selectat" : full ? "Limită" : "Adaugă"}</span>
                </button>
              );
            })
          )}
        </div>
      ) : (
        <div>
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--lr-muted)]">
            Rapide
          </p>
          <div className="flex flex-wrap gap-1.5">
            {POPULAR_CITIES.map((city) => {
              const on = value.includes(city);
              const full = !on && value.length >= max;
              return (
                <button
                  key={city}
                  type="button"
                  disabled={full}
                  onClick={() => onToggle(city)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition disabled:opacity-40 ${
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
      )}
    </div>
  );
}
