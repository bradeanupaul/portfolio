"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Plus, Search, Trash2, X } from "lucide-react";
import {
  CRM_STATUSES,
  CRM_STATUS_COLORS,
  CRM_STATUS_LABELS,
  type CrmStatus,
} from "@/lib/leadradar/crm-status";
import type { Business } from "@/lib/leadradar/types";
import {
  useLeadsSession,
  type LeadsScoreFilter,
  type LeadsSort,
  type LeadsWebsiteFilter,
} from "@/components/leadradar/session";
import { ConfirmDialog } from "@/components/leadradar/ui/ConfirmDialog";
import { Select } from "@/components/leadradar/ui/Select";
import { CardMotion, Rise } from "@/components/leadradar/ui/rise";
import { IndustrySiteLine } from "@/lib/leadradar/labels";
import { cn } from "@/lib/utils";

type LeadsTableProps = {
  initialItems: Business[];
};

type PendingDelete =
  | { mode: "single"; ids: string[]; names: string[] }
  | { mode: "bulk"; ids: string[]; names: string[] };

export function LeadsTable({ initialItems }: LeadsTableProps) {
  const [items, setItems] = useState(initialItems);
  const {
    query,
    setQuery,
    statusFilter,
    setStatusFilter,
    cityFilter,
    setCityFilter,
    websiteFilter,
    setWebsiteFilter,
    scoreFilter,
    setScoreFilter,
    sort,
    setSort,
  } = useLeadsSession();
  const [creating, setCreating] = useState(false);
  const [rescoring, setRescoring] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [pending, setPending] = useState<PendingDelete | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  useEffect(() => {
    setSelected((prev) => {
      const alive = new Set(items.map((i) => i.id));
      const next = new Set<string>();
      for (const id of prev) if (alive.has(id)) next.add(id);
      return next.size === prev.size ? prev : next;
    });
  }, [items]);

  const cities = useMemo(() => {
    const set = new Set<string>();
    for (const item of items) {
      const city = item.city?.trim();
      if (city) set.add(city);
    }
    return [...set].sort((a, b) => a.localeCompare(b, "ro"));
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = items.filter((item) => {
      if (statusFilter !== "all" && item.crmStatus !== statusFilter)
        return false;
      if (cityFilter !== "all" && (item.city?.trim() ?? "") !== cityFilter)
        return false;
      if (websiteFilter === "with" && !item.website) return false;
      if (websiteFilter === "without" && item.website) return false;
      if (scoreFilter === "high" && item.score < 70) return false;
      if (scoreFilter === "mid" && (item.score < 40 || item.score >= 70))
        return false;
      if (scoreFilter === "low" && item.score >= 40) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (item.city?.toLowerCase().includes(q) ?? false) ||
        (item.email?.toLowerCase().includes(q) ?? false) ||
        (item.phone?.toLowerCase().includes(q) ?? false)
      );
    });

    list.sort((a, b) => {
      if (sort === "score-asc") return a.score - b.score;
      if (sort === "name") return a.name.localeCompare(b.name, "ro");
      if (sort === "updated")
        return (
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
      return b.score - a.score;
    });
    return list;
  }, [
    items,
    query,
    statusFilter,
    cityFilter,
    websiteFilter,
    scoreFilter,
    sort,
  ]);

  const filteredIds = useMemo(
    () => filtered.map((item) => item.id),
    [filtered],
  );
  const allFilteredSelected =
    filteredIds.length > 0 && filteredIds.every((id) => selected.has(id));
  const someFilteredSelected =
    filteredIds.some((id) => selected.has(id)) && !allFilteredSelected;

  const hasExtraFilters =
    statusFilter !== "all" ||
    cityFilter !== "all" ||
    websiteFilter !== "all" ||
    scoreFilter !== "all" ||
    sort !== "score-desc" ||
    query.trim().length > 0;

  function clearFilters() {
    setQuery("");
    setStatusFilter("all");
    setCityFilter("all");
    setWebsiteFilter("all");
    setScoreFilter("all");
    setSort("score-desc");
  }

  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAllFiltered() {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allFilteredSelected) {
        for (const id of filteredIds) next.delete(id);
      } else {
        for (const id of filteredIds) next.add(id);
      }
      return next;
    });
  }

  function askDeleteOne(lead: Business) {
    setPending({ mode: "single", ids: [lead.id], names: [lead.name] });
  }

  function askDeleteSelected() {
    const ids = [...selected];
    if (ids.length === 0) return;
    const names = items
      .filter((item) => selected.has(item.id))
      .map((item) => item.name);
    setPending({ mode: "bulk", ids, names });
  }

  async function confirmDelete() {
    if (!pending || pending.ids.length === 0) return;
    setError(null);
    setDeleting(true);
    try {
      const res = await fetch("/api/leadradar/businesses/bulk-delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: pending.ids }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        deleted?: string[];
        message?: string;
      };
      if (!res.ok || !data.ok) {
        setError(data.message ?? "Ștergerea a eșuat.");
        return;
      }
      const gone = new Set(data.deleted ?? pending.ids);
      setItems((prev) => prev.filter((item) => !gone.has(item.id)));
      setSelected((prev) => {
        const next = new Set(prev);
        for (const id of gone) next.delete(id);
        return next;
      });
      setPending(null);
    } catch {
      setError("Rețeaua a eșuat la ștergere.");
    } finally {
      setDeleting(false);
    }
  }

  async function createQuickLead() {
    setError(null);
    setCreating(true);
    try {
      const res = await fetch("/api/leadradar/businesses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: `Prospect ${new Date().toLocaleDateString("ro-RO")}`,
          industry: "hospitality",
          source: "ui-quick",
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        item?: Business;
        message?: string;
      };
      if (!res.ok || !data.ok || !data.item) {
        setError(data.message ?? "Crearea a eșuat.");
        return;
      }
      setItems((prev) => [data.item!, ...prev]);
    } catch {
      setError("Rețeaua a eșuat.");
    } finally {
      setCreating(false);
    }
  }

  async function rescoreAll() {
    setError(null);
    setRescoring(true);
    try {
      const res = await fetch("/api/leadradar/businesses/rescore", {
        method: "POST",
      });
      const data = (await res.json()) as {
        ok?: boolean;
        updated?: number;
        message?: string;
      };
      if (!res.ok || !data.ok) {
        setError(data.message ?? "Recalcularea a eșuat.");
        return;
      }
      const list = await fetch("/api/leadradar/businesses");
      const body = (await list.json()) as { ok?: boolean; items?: Business[] };
      if (body.ok && body.items) setItems(body.items);
    } catch {
      setError("Rețeaua a eșuat la recalculare.");
    } finally {
      setRescoring(false);
    }
  }

  const pendingPreview =
    pending == null
      ? null
      : pending.names.length <= 3
        ? pending.names.map((n) => `„${n}”`).join(", ")
        : `${pending.names
            .slice(0, 2)
            .map((n) => `„${n}”`)
            .join(", ")} și încă ${pending.names.length - 2}`;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-visible">
      <Rise delay={0.04} className="lr-leads-toolbar shrink-0 space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative max-w-md flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--lr-muted)]"
              aria-hidden
              strokeWidth={2.1}
            />
            <input
              type="search"
              placeholder="Nume, oraș, email sau telefon"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="lr-input lr-input-icon"
            />
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={rescoreAll}
              disabled={rescoring}
              className="lr-btn w-full disabled:opacity-60 sm:w-auto"
              title="Recalculează scorul: fără site / site slab = scor mare"
            >
              {rescoring ? "Recalculez…" : "Recalculează oport."}
            </button>
            <button
              type="button"
              onClick={createQuickLead}
              disabled={creating}
              className="lr-btn lr-btn-primary w-full disabled:opacity-60 sm:w-auto"
            >
              <Plus className="h-4 w-4" aria-hidden strokeWidth={2.2} />
              Adaugă prospect
            </button>
          </div>
        </div>

        <div className="lr-leads-filters">
          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            className="min-w-[10.5rem] flex-1"
            options={[
              { value: "all" as const, label: "Toate statusurile" },
              ...CRM_STATUSES.map((status) => ({
                value: status as CrmStatus | "all",
                label: CRM_STATUS_LABELS[status],
              })),
            ]}
          />
          <Select
            value={cityFilter}
            onChange={setCityFilter}
            className="min-w-[9.5rem] flex-1"
            options={[
              { value: "all", label: "Toate orașele" },
              ...cities.map((city) => ({ value: city, label: city })),
            ]}
          />
          <Select
            value={websiteFilter}
            onChange={(v) => setWebsiteFilter(v as LeadsWebsiteFilter)}
            className="min-w-[9.5rem] flex-1"
            options={[
              { value: "all", label: "Site: oricare" },
              { value: "without", label: "Fără website" },
              { value: "with", label: "Cu website" },
            ]}
          />
          <Select
            value={scoreFilter}
            onChange={(v) => setScoreFilter(v as LeadsScoreFilter)}
            className="min-w-[9.5rem] flex-1"
            options={[
              { value: "all", label: "Scor: oricare" },
              { value: "high", label: "Scor ≥ 70" },
              { value: "mid", label: "Scor 40–69" },
              { value: "low", label: "Scor sub 40" },
            ]}
          />
          <Select
            value={sort}
            onChange={(v) => setSort(v as LeadsSort)}
            className="min-w-[10rem] flex-1"
            options={[
              { value: "score-desc", label: "Sortare: oport. ↓" },
              { value: "score-asc", label: "Sortare: oport. ↑" },
              { value: "updated", label: "Sortare: recent" },
              { value: "name", label: "Sortare: nume" },
            ]}
          />
          {hasExtraFilters ? (
            <button
              type="button"
              className="lr-btn lr-btn-ghost shrink-0"
              onClick={clearFilters}
            >
              <X className="h-3.5 w-3.5" strokeWidth={2.2} />
              Resetează
            </button>
          ) : null}
        </div>
      </Rise>

      {selected.size > 0 ? (
        <div className="lr-selection-bar shrink-0" role="status">
          <p className="text-sm font-semibold">
            {selected.size} selectat{selected.size === 1 ? "" : "e"}
            <span className="font-normal text-[var(--lr-muted)]">
              {" "}
              · {filtered.length} în filtru
            </span>
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="lr-btn lr-btn-ghost"
              onClick={toggleAllFiltered}
            >
              {allFilteredSelected
                ? "Deselectează filtrul"
                : "Selectează filtrul"}
            </button>
            <button
              type="button"
              className="lr-btn lr-btn-ghost"
              onClick={() => setSelected(new Set())}
            >
              Golește selecția
            </button>
            <button
              type="button"
              className="lr-btn lr-btn-danger"
              onClick={askDeleteSelected}
            >
              <Trash2 className="h-4 w-4" strokeWidth={2.1} />
              Șterge selectate
            </button>
          </div>
        </div>
      ) : null}

      {error ? (
        <p
          className="rounded-full bg-[rgba(251,113,133,0.14)] px-4 py-2 text-sm text-[var(--lr-danger)]"
          role="alert"
        >
          {error}
        </p>
      ) : null}

      <Rise delay={0.1} className="lr-panel-flush lr-scroll-card min-h-0 flex-1">
        <div className="lr-scroll-card-body overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="sticky top-0 z-[1] bg-[var(--lr-bg-raised)] text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--lr-muted)]">
              <tr>
                <th className="w-12 px-3 py-3.5">
                  <label className="lr-check">
                    <input
                      type="checkbox"
                      checked={allFilteredSelected}
                      ref={(el) => {
                        if (el) el.indeterminate = someFilteredSelected;
                      }}
                      onChange={toggleAllFiltered}
                      aria-label="Selectează toate din filtru"
                    />
                    <span />
                  </label>
                </th>
                <th className="px-4 py-3.5">Firmă</th>
                <th className="px-4 py-3.5">Oraș</th>
                <th className="px-4 py-3.5">Status</th>
                <th
                  className="px-4 py-3.5"
                  title="Mai mare = mai interesant (site slab / lipsă)"
                >
                  Oport.
                </th>
                <th className="px-4 py-3.5">Modificat</th>
                <th className="px-4 py-3.5 text-right"> </th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-12 text-center text-[var(--lr-muted)]"
                  >
                    Niciun rezultat pentru filtrele astea.
                  </td>
                </tr>
              ) : (
                filtered.map((lead, index) => {
                  const isOn = selected.has(lead.id);
                  return (
                    <CardMotion
                      key={lead.id}
                      as="tr"
                      index={Math.min(index, 14)}
                      baseDelay={0.12}
                      className={cn(
                        "border-t border-[var(--lr-line-soft)] transition hover:bg-[var(--lr-accent-soft)]/50",
                        isOn && "bg-[var(--lr-accent-soft)]/40",
                      )}
                    >
                      <td className="px-3 py-3.5">
                        <label className="lr-check">
                          <input
                            type="checkbox"
                            checked={isOn}
                            onChange={() => toggleOne(lead.id)}
                            aria-label={`Selectează ${lead.name}`}
                          />
                          <span />
                        </label>
                      </td>
                      <td className="px-4 py-3.5">
                        <Link
                          href={`/leadradar/leads/${lead.id}`}
                          className="font-semibold hover:text-[var(--lr-accent-hover)]"
                        >
                          {lead.name}
                        </Link>
                        <p className="text-xs text-[var(--lr-muted)]">
                          <IndustrySiteLine
                            industry={lead.industry}
                            website={lead.website}
                          />
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-[var(--lr-muted)]">
                        {lead.city ?? "—"}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold",
                            CRM_STATUS_COLORS[lead.crmStatus],
                          )}
                        >
                          {CRM_STATUS_LABELS[lead.crmStatus]}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="lr-chip tabular-nums">
                          {lead.score}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[var(--lr-muted)]">
                        {new Date(lead.updatedAt).toLocaleString("ro-RO")}
                      </td>
                      <td className="px-3 py-3.5 text-right">
                        <button
                          type="button"
                          className="lr-icon-btn"
                          aria-label={`Șterge ${lead.name}`}
                          title="Șterge prospect"
                          onClick={() => askDeleteOne(lead)}
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={2.1} />
                        </button>
                      </td>
                    </CardMotion>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Rise>

      <ConfirmDialog
        open={pending != null}
        tone="danger"
        busy={deleting}
        title={
          pending?.mode === "bulk" && (pending.ids.length ?? 0) > 1
            ? `Ștergi ${pending.ids.length} prospecte?`
            : "Ștergi prospectul?"
        }
        description={
          <>
            <p>
              {pending?.mode === "bulk" && (pending.ids.length ?? 0) > 1
                ? "Prospectele selectate dispar din listă. Poți reimporta din Discover dacă e nevoie."
                : "Prospectul dispare din listă. Poți reimporta din Discover dacă e nevoie."}
            </p>
            {pendingPreview ? (
              <p className="lr-dialog-names">{pendingPreview}</p>
            ) : null}
          </>
        }
        confirmLabel={
          pending && pending.ids.length > 1
            ? `Șterge ${pending.ids.length}`
            : "Șterge"
        }
        cancelLabel="Anulează"
        onCancel={() => {
          if (!deleting) setPending(null);
        }}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
