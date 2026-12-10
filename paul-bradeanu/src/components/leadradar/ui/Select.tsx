"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type SelectOption<T extends string = string> = {
  value: T;
  label: string;
  icon?: React.ReactNode;
};

type SelectProps<T extends string> = {
  value: T;
  onChange: (value: T) => void;
  options: SelectOption<T>[];
  label?: string;
  id?: string;
  className?: string;
  placeholder?: string;
};

export function Select<T extends string>({
  value,
  onChange,
  options,
  label,
  id: idProp,
  className,
  placeholder = "Alege",
}: SelectProps<T>) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.value === value);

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

  return (
    <div
      ref={rootRef}
      className={cn("relative", open && "z-[80]", className)}
    >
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
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="lr-input flex items-center justify-between gap-2 text-left"
      >
        <span
          className={cn(
            "flex min-w-0 items-center gap-2",
            !selected && "text-[var(--lr-muted)]",
          )}
        >
          {selected?.icon ? (
            <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center text-[var(--lr-accent)] [&_svg]:h-4 [&_svg]:w-4">
              {selected.icon}
            </span>
          ) : null}
          <span className="truncate">{selected?.label ?? placeholder}</span>
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-[var(--lr-muted)] transition-transform duration-200",
            open && "rotate-180",
          )}
          strokeWidth={2.2}
          aria-hidden
        />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="absolute left-0 right-0 z-[90] mt-2 max-h-64 w-full overflow-auto rounded-2xl border border-[var(--lr-line-soft)] bg-[var(--lr-bg-raised)] p-1.5 shadow-[var(--lr-shadow-lg)]"
          >
            {options.map((opt) => {
              const active = opt.value === value;
              return (
                <li key={opt.value} role="option" aria-selected={active}>
                  <button
                    type="button"
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition",
                      active
                        ? "bg-[var(--lr-accent-soft)] font-semibold text-[var(--lr-accent-hover)]"
                        : "text-[var(--lr-fg)] hover:bg-[var(--lr-bg-soft)]",
                    )}
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      {opt.icon ? (
                        <span
                          className={cn(
                            "inline-flex h-4 w-4 shrink-0 items-center justify-center [&_svg]:h-4 [&_svg]:w-4",
                            active
                              ? "text-[var(--lr-accent-hover)]"
                              : "text-[var(--lr-muted)]",
                          )}
                        >
                          {opt.icon}
                        </span>
                      ) : null}
                      <span className="truncate">{opt.label}</span>
                    </span>
                    {active ? (
                      <Check className="h-4 w-4 shrink-0" strokeWidth={2.4} aria-hidden />
                    ) : null}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
