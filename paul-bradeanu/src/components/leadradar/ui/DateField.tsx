"use client";

import { AnimatePresence, motion } from "motion/react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["Lu", "Ma", "Mi", "Jo", "Vi", "Sâ", "Du"] as const;

type DateFieldProps = {
  label?: string;
  value: string; // YYYY-MM-DD
  onChange: (value: string) => void;
  className?: string;
};

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function toIso(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function parseIso(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(y!, m! - 1, d!);
  if (Number.isNaN(dt.getTime())) return null;
  return dt;
}

function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function daysInMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
}

/** Monday-first weekday index 0..6 */
function mondayIndex(d: Date) {
  return (d.getDay() + 6) % 7;
}

export function DateField({ label, value, onChange, className }: DateFieldProps) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const selected = parseIso(value);
  const [cursor, setCursor] = useState(() =>
    startOfMonth(selected ?? new Date()),
  );

  useEffect(() => {
    if (selected) setCursor(startOfMonth(selected));
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const cells = useMemo(() => {
    const first = startOfMonth(cursor);
    const offset = mondayIndex(first);
    const total = daysInMonth(cursor);
    const out: Array<{ day: number; iso: string; inMonth: boolean } | null> =
      [];
    for (let i = 0; i < offset; i += 1) out.push(null);
    for (let day = 1; day <= total; day += 1) {
      const iso = `${cursor.getFullYear()}-${pad(cursor.getMonth() + 1)}-${pad(day)}`;
      out.push({ day, iso, inMonth: true });
    }
    while (out.length % 7 !== 0) out.push(null);
    return out;
  }, [cursor]);

  const monthLabel = cursor.toLocaleDateString("ro-RO", {
    month: "long",
    year: "numeric",
  });

  return (
    <div ref={rootRef} className={cn("relative z-[60]", className)}>
      {label ? (
        <label
          htmlFor={id}
          className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--lr-muted)]"
        >
          {label}
        </label>
      ) : null}
      <button
        id={id}
        type="button"
        className="lr-input flex items-center justify-between gap-2 text-left"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className={cn(!value && "text-[var(--lr-muted)]")}>
          {value || "Alege data"}
        </span>
        <CalendarDays
          className="h-4 w-4 shrink-0 text-[var(--lr-muted)]"
          strokeWidth={2.1}
          aria-hidden
        />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            role="dialog"
            aria-label="Calendar"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="lr-datepicker absolute left-0 top-[calc(100%+0.45rem)] z-[80] w-[288px] p-3"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <button
                type="button"
                className="lr-icon-btn"
                aria-label="Luna anterioară"
                onClick={() =>
                  setCursor(
                    new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1),
                  )
                }
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <p className="text-sm font-semibold capitalize">{monthLabel}</p>
              <button
                type="button"
                className="lr-icon-btn"
                aria-label="Luna următoare"
                onClick={() =>
                  setCursor(
                    new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1),
                  )
                }
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-1 grid grid-cols-7 gap-1">
              {WEEKDAYS.map((d) => (
                <span
                  key={d}
                  className="py-1 text-center text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--lr-muted)]"
                >
                  {d}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {cells.map((cell, i) =>
                cell ? (
                  <button
                    key={cell.iso}
                    type="button"
                    className={cn(
                      "h-9 rounded-xl text-sm font-medium transition",
                      value === cell.iso
                        ? "bg-[linear-gradient(145deg,#3ea0ff,#1476ef)] text-white shadow-[0_8px_18px_rgba(37,140,255,0.35)]"
                        : "text-[var(--lr-fg)] hover:bg-[var(--lr-accent-soft)]",
                    )}
                    onClick={() => {
                      onChange(cell.iso);
                      setOpen(false);
                    }}
                  >
                    {cell.day}
                  </button>
                ) : (
                  <span key={`e-${i}`} className="h-9" />
                ),
              )}
            </div>

            <div className="mt-2 flex items-center justify-between gap-2 border-t border-[var(--lr-line-soft)] pt-2">
              <button
                type="button"
                className="text-xs font-semibold text-[var(--lr-muted)] hover:text-[var(--lr-fg)]"
                onClick={() => {
                  onChange("");
                  setOpen(false);
                }}
              >
                Șterge
              </button>
              <button
                type="button"
                className="text-xs font-semibold text-[var(--lr-accent-hover)]"
                onClick={() => {
                  onChange(toIso(new Date()));
                  setOpen(false);
                }}
              >
                Azi
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
