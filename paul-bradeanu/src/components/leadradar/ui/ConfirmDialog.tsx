"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertTriangle, X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  busy?: boolean;
  tone?: "danger" | "default";
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirmă",
  cancelLabel = "Anulează",
  busy = false,
  tone = "danger",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const reduce = useReducedMotion();
  const titleId = useId();
  const descId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const t = window.setTimeout(() => {
      panelRef.current
        ?.querySelector<HTMLElement>("[data-lr-confirm-cancel]")
        ?.focus();
    }, 20);
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && !busy) onCancel();
    }
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [open, busy, onCancel]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="lr-dialog-root"
          role="presentation"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <button
            type="button"
            className="lr-dialog-backdrop"
            aria-label="Închide"
            disabled={busy}
            onClick={() => {
              if (!busy) onCancel();
            }}
          />
          <motion.div
            ref={panelRef}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descId}
            className={`lr-dialog ${tone === "danger" ? "lr-dialog--danger" : ""}`}
            initial={reduce ? false : { opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0, scale: 0.985 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <button
              type="button"
              className="lr-dialog-close"
              aria-label="Închide"
              disabled={busy}
              onClick={onCancel}
            >
              <X className="h-4 w-4" strokeWidth={2.2} />
            </button>

            <div className="lr-dialog-icon" aria-hidden>
              <AlertTriangle className="h-5 w-5" strokeWidth={2.1} />
            </div>

            <h2 id={titleId} className="lr-dialog-title">
              {title}
            </h2>
            <div id={descId} className="lr-dialog-desc">
              {description}
            </div>

            <div className="lr-dialog-actions">
              <button
                type="button"
                data-lr-confirm-cancel
                className="lr-btn lr-btn-ghost"
                disabled={busy}
                onClick={onCancel}
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                className={`lr-btn ${tone === "danger" ? "lr-btn-danger" : "lr-btn-primary"}`}
                disabled={busy}
                onClick={onConfirm}
              >
                {busy ? "Se șterge…" : confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
