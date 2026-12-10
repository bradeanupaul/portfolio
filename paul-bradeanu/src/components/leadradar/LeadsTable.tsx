"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { Plus, Search, Trash2 } from "lucide-react";
import {
  CRM_STATUSES,
  CRM_STATUS_COLORS,
  CRM_STATUS_LABELS,
  type CrmStatus,
} from "@/lib/leadradar/crm-status";
import type { Business } from "@/lib/leadradar/types";
import { useLeadsSession } from "@/components/leadradar/session";
import { Select } from "@/components/leadradar/ui/Select";
import { riseTransition } from "@/components/leadradar/ui/rise";
import { cn } from "@/lib/utils";

type LeadsTableProps = {
  initialItems: Business[];
};

export function LeadsTable({ initialItems }: LeadsTableProps) {
  const [items, setItems] = useState(initialItems);
  const { query, setQuery, statusFilter, setStatusFilter } = useLeadsSession();
  const [creating, setCreating] = useState(false);
  const [rescoring, setRescoring] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setItems(initialItems);
  }, [initialItems]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((item) => {
        if (statusFilter !== "all" && item.crmStatus !== statusFilter)
          return false;
        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          (item.city?.toLowerCase().includes(q) ?? false) ||
          (item.email?.toLowerCase().includes(q) ?? false)
        );
      })
      .sort((a, b) => b.score - a.score);
  }, [items, query, statusFilter]);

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

  async function deleteLead(id: string, name: string) {
    if (
      !window.confirm(
        `Ștergi prospectul „${name}”? Acțiunea scoate lead-ul din listă.`,
      )
    ) {
      return;
    }
    setError(null);
    setDeletingId(id);
    try {
      const res = await fetch(`/api/leadradar/businesses/${id}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !data.ok) {
        setError(data.message ?? "Ștergerea a eșuat.");
        return;
      }
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setError("Rețeaua a eșuat la ștergere.");
    } finally {
      setDeletingId(null);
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

  return (
    <motion.div
      className="lr-rise flex min-h-0 flex-1 flex-col gap-4 overflow-visible"
      style={{ animationDelay: "0.06s" }}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={riseTransition(0.06)}
    >
      <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-md flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--lr-muted)]"
            aria-hidden
            strokeWidth={2.1}
          />
          <input
            type="search"
            placeholder="Nume, oraș sau email"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="lr-input lr-input-icon"
          />
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            className="w-full sm:min-w-[12rem] sm:w-auto"
            options={[
              { value: "all" as const, label: "Toate statusurile" },
              ...CRM_STATUSES.map((status) => ({
                value: status as CrmStatus | "all",
                label: CRM_STATUS_LABELS[status],
              })),
            ]}
          />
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
      {error ? (
        <p
          className="rounded-full bg-[rgba(251,113,133,0.14)] px-4 py-2 text-sm text-[var(--lr-danger)]"
          role="alert"
        >
          {error}
        </p>
      ) : null}
      <div className="lr-panel-flush lr-scroll-card min-h-0 flex-1">
        <div className="lr-scroll-card-body overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="sticky top-0 z-[1] bg-[var(--lr-bg-raised)] text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--lr-muted)]">
              <tr>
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
                    colSpan={6}
                    className="px-4 py-12 text-center text-[var(--lr-muted)]"
                  >
                    Niciun rezultat pentru filtrele astea.
                  </td>
                </tr>
              ) : (
                filtered.map((lead) => (
                  <tr
                    key={lead.id}
                    className="border-t border-[var(--lr-line-soft)] transition hover:bg-[var(--lr-accent-soft)]/50"
                  >
                    <td className="px-4 py-3.5">
                      <Link
                        href={`/leadradar/leads/${lead.id}`}
                        className="font-semibold hover:text-[var(--lr-accent-hover)]"
                      >
                        {lead.name}
                      </Link>
                      <p className="text-xs text-[var(--lr-muted)]">
                        {lead.industry ?? "—"}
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
                      <span className="lr-chip tabular-nums">{lead.score}</span>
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
                        disabled={deletingId === lead.id}
                        onClick={() => void deleteLead(lead.id, lead.name)}
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={2.1} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
