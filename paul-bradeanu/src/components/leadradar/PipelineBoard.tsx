"use client";

import Link from "next/link";
import { GripVertical } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  CRM_STATUSES,
  CRM_STATUS_LABELS,
  type CrmStatus,
} from "@/lib/leadradar/crm-status";
import type { Business } from "@/lib/leadradar/types";

const ORDER_KEY = "leadradar.pipeline.columnOrder";

type PipelineBoardProps = {
  businesses: Business[];
};

function loadOrder(): CrmStatus[] {
  if (typeof window === "undefined") return [...CRM_STATUSES];
  try {
    const raw = localStorage.getItem(ORDER_KEY);
    if (!raw) return [...CRM_STATUSES];
    const parsed = JSON.parse(raw) as string[];
    const valid = parsed.filter((s): s is CrmStatus =>
      (CRM_STATUSES as readonly string[]).includes(s),
    );
    for (const s of CRM_STATUSES) {
      if (!valid.includes(s)) valid.push(s);
    }
    return valid;
  } catch {
    return [...CRM_STATUSES];
  }
}

export function PipelineBoard({ businesses }: PipelineBoardProps) {
  const [order, setOrder] = useState<CrmStatus[]>([...CRM_STATUSES]);
  const [dragging, setDragging] = useState<CrmStatus | null>(null);
  const [over, setOver] = useState<CrmStatus | null>(null);

  useEffect(() => {
    setOrder(loadOrder());
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(ORDER_KEY, JSON.stringify(order));
    } catch {
      /* ignore */
    }
  }, [order]);

  const byStatus = useMemo(() => {
    const map = Object.fromEntries(
      CRM_STATUSES.map((s) => [s, [] as Business[]]),
    ) as Record<CrmStatus, Business[]>;
    for (const b of businesses) {
      map[b.crmStatus]?.push(b);
    }
    return map;
  }, [businesses]);

  function onDrop(target: CrmStatus) {
    if (!dragging || dragging === target) {
      setDragging(null);
      setOver(null);
      return;
    }
    setOrder((prev) => {
      const next = prev.filter((s) => s !== dragging);
      const idx = next.indexOf(target);
      next.splice(idx, 0, dragging);
      return next;
    });
    setDragging(null);
    setOver(null);
  }

  return (
    <div className="lr-pipeline">
      {order.map((status) => {
        const items = byStatus[status] ?? [];
        const isOver = over === status && dragging !== status;
        return (
          <section
            key={status}
            className="lr-pipe-col"
            data-over={isOver || undefined}
            data-dragging={dragging === status || undefined}
            onDragOver={(e) => {
              e.preventDefault();
              setOver(status);
            }}
            onDrop={() => onDrop(status)}
          >
            <header
              className="lr-pipe-col-head"
              draggable
              onDragStart={() => setDragging(status)}
              onDragEnd={() => {
                setDragging(null);
                setOver(null);
              }}
              title="Trage ca să reordonezi coloana"
            >
              <span className="flex min-w-0 items-center gap-1.5">
                <GripVertical
                  className="h-3.5 w-3.5 shrink-0 text-[var(--lr-muted)]"
                  aria-hidden
                  strokeWidth={2}
                />
                <h2 className="truncate text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--lr-muted)]">
                  {CRM_STATUS_LABELS[status]}
                </h2>
              </span>
              <span className="lr-chip tabular-nums">{items.length}</span>
            </header>

            <ul className="lr-pipe-list">
              {items.length === 0 ? (
                <li className="lr-pipe-empty">Niciun prospect</li>
              ) : (
                items.map((b) => (
                  <li key={b.id}>
                    <Link href={`/leadradar/leads/${b.id}`} className="lr-pipe-card">
                      <p className="truncate text-[13px] font-semibold leading-snug">
                        {b.name}
                      </p>
                      <p className="mt-1 truncate text-[11px] text-[var(--lr-muted)]">
                        {[b.city, b.county].filter(Boolean).join(", ") || "Fără locație"}
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <span className="truncate text-[10px] uppercase tracking-[0.06em] text-[var(--lr-muted)]">
                          {b.industry ?? b.source ?? "—"}
                        </span>
                        <span className="tabular-nums text-[11px] font-semibold text-[var(--lr-accent-hover)]">
                          {b.score ?? 0}
                        </span>
                      </div>
                    </Link>
                  </li>
                ))
              )}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
