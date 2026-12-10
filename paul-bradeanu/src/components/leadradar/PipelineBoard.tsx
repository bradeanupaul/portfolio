"use client";

import Link from "next/link";
import { GripVertical } from "lucide-react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import {
  CRM_STATUSES,
  CRM_STATUS_LABELS,
  type CrmStatus,
} from "@/lib/leadradar/crm-status";
import type { Business } from "@/lib/leadradar/types";
import { CardMotion } from "@/components/leadradar/ui/rise";
import { IndustrySiteLine } from "@/lib/leadradar/labels";

const ORDER_KEY = "leadradar.pipeline.columnOrder";

type PipelineBoardProps = {
  businesses: Business[];
};

type DragColumn = { type: "column"; status: CrmStatus };
type DragCard = { type: "card"; id: string; from: CrmStatus };
type DragState = DragColumn | DragCard | null;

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

function groupByStatus(list: Business[]) {
  const map = Object.fromEntries(
    CRM_STATUSES.map((s) => [s, [] as Business[]]),
  ) as Record<CrmStatus, Business[]>;
  for (const b of list) map[b.crmStatus]?.push(b);
  return map;
}

export function PipelineBoard({ businesses }: PipelineBoardProps) {
  const [order, setOrder] = useState<CrmStatus[]>([...CRM_STATUSES]);
  const [items, setItems] = useState(businesses);
  const [drag, setDrag] = useState<DragState>(null);
  const [overCol, setOverCol] = useState<CrmStatus | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  useEffect(() => setOrder(loadOrder()), []);
  useEffect(() => setItems(businesses), [businesses]);
  useEffect(() => {
    try {
      localStorage.setItem(ORDER_KEY, JSON.stringify(order));
    } catch {
      /* ignore */
    }
  }, [order]);

  const byStatus = useMemo(() => groupByStatus(items), [items]);

  async function persistStatus(id: string, crmStatus: CrmStatus) {
    try {
      const res = await fetch(`/api/leadradar/businesses/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ crmStatus }),
      });
      if (!res.ok) throw new Error("fail");
    } catch {
      setItems(businesses);
    }
  }

  function clearDrag() {
    setDrag(null);
    setOverCol(null);
    setOverIndex(null);
  }

  function finishDrop(target: CrmStatus) {
    if (!drag) {
      clearDrag();
      return;
    }

    if (drag.type === "column") {
      if (drag.status !== target) {
        setOrder((prev) => {
          const next = prev.filter((s) => s !== drag.status);
          const idx = next.indexOf(target);
          next.splice(Math.max(idx, 0), 0, drag.status);
          return next;
        });
      }
      clearDrag();
      return;
    }

    const list = byStatus[target] ?? [];
    const idx = overIndex ?? list.length;
    const from = drag.from;
    const id = drag.id;

    setItems((prev) => {
      const moving = prev.find((b) => b.id === id);
      if (!moving) return prev;
      const without = prev.filter((b) => b.id !== id);
      const updated: Business = { ...moving, crmStatus: target };
      const inCol = without.filter((b) => b.crmStatus === target);
      const rest = without.filter((b) => b.crmStatus !== target);
      inCol.splice(Math.max(0, Math.min(idx, inCol.length)), 0, updated);
      return [...rest, ...inCol];
    });

    if (from !== target) void persistStatus(id, target);
    clearDrag();
  }

  return (
    <LayoutGroup>
      <div className="lr-pipeline">
        {order.map((status, colIndex) => {
          const colItems = byStatus[status] ?? [];
          const colActive =
            overCol === status &&
            Boolean(drag) &&
            !(drag?.type === "column" && drag.status === status);

          return (
            <CardMotion
              key={status}
              as="section"
              index={colIndex}
              baseDelay={0.05}
              className="lr-pipe-col"
              data-over={colActive || undefined}
              data-dragging={
                drag?.type === "column" && drag.status === status
                  ? true
                  : undefined
              }
              onDragOver={(e) => {
                e.preventDefault();
                setOverCol(status);
              }}
              onDrop={(e) => {
                e.preventDefault();
                finishDrop(status);
              }}
            >
              <header
                className="lr-pipe-col-head"
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.effectAllowed = "move";
                  e.dataTransfer.setData("text/plain", `col:${status}`);
                  setDrag({ type: "column", status });
                }}
                onDragEnd={clearDrag}
                title="Trage coloana"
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
                <span className="lr-chip tabular-nums">{colItems.length}</span>
              </header>

              <ul className="lr-pipe-list">
                <AnimatePresence initial={false}>
                  {colItems.length === 0 ? (
                    <motion.li
                      key="empty"
                      layout
                      className="lr-pipe-empty"
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setOverCol(status);
                        setOverIndex(0);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setOverIndex(0);
                        finishDrop(status);
                      }}
                    >
                      Trage un prospect aici
                    </motion.li>
                  ) : (
                    colItems.map((b, index) => {
                      const showGap =
                        drag?.type === "card" &&
                        overCol === status &&
                        overIndex === index;
                      const isDragging =
                        drag?.type === "card" && drag.id === b.id;
                      return (
                        <li key={b.id}>
                          {showGap ? <div className="lr-pipe-gap" /> : null}
                          <motion.div
                            layout
                            transition={{
                              type: "spring",
                              stiffness: 420,
                              damping: 34,
                            }}
                            className="lr-pipe-card-wrap"
                            data-dragging={isDragging || undefined}
                          >
                            <div
                              className="lr-pipe-card"
                              draggable
                              onDragStart={(e) => {
                                e.dataTransfer.effectAllowed = "move";
                                e.dataTransfer.setData(
                                  "text/plain",
                                  `card:${b.id}`,
                                );
                                setDrag({
                                  type: "card",
                                  id: b.id,
                                  from: status,
                                });
                              }}
                              onDragEnd={clearDrag}
                              onDragOver={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setOverCol(status);
                                const rect = (
                                  e.currentTarget as HTMLElement
                                ).getBoundingClientRect();
                                const mid = rect.top + rect.height / 2;
                                setOverIndex(
                                  e.clientY < mid ? index : index + 1,
                                );
                              }}
                              onDrop={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                finishDrop(status);
                              }}
                            >
                              <div className="flex items-start gap-1.5">
                                <span
                                  className="mt-0.5 cursor-grab text-[var(--lr-muted)] active:cursor-grabbing"
                                  aria-hidden
                                >
                                  <GripVertical className="h-3.5 w-3.5" />
                                </span>
                                <div className="min-w-0 flex-1">
                                  <Link
                                    href={`/leadradar/leads/${b.id}`}
                                    className="block truncate text-[13px] font-semibold leading-snug hover:text-[var(--lr-accent-hover)]"
                                    draggable={false}
                                    onClick={(ev) => {
                                      if (drag) ev.preventDefault();
                                    }}
                                  >
                                    {b.name}
                                  </Link>
                                  <p className="mt-1 truncate text-[11px] text-[var(--lr-muted)]">
                                    {[b.city, b.county]
                                      .filter(Boolean)
                                      .join(", ") || "Fără locație"}
                                  </p>
                                  <div className="mt-2 flex items-center justify-between gap-2">
                                    <span className="truncate text-[10px] tracking-[0.02em] text-[var(--lr-muted)]">
                                      <IndustrySiteLine
                                        industry={b.industry}
                                        website={b.website}
                                      />
                                    </span>
                                    <span className="tabular-nums text-[11px] font-semibold text-[var(--lr-accent-hover)]">
                                      {b.score ?? 0}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        </li>
                      );
                    })
                  )}
                </AnimatePresence>
                {drag?.type === "card" &&
                overCol === status &&
                overIndex === colItems.length &&
                colItems.length > 0 ? (
                  <li className="lr-pipe-gap" />
                ) : null}
              </ul>
            </CardMotion>
          );
        })}
      </div>
    </LayoutGroup>
  );
}
