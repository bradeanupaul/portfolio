"use client";

import { Wifi, WifiOff } from "lucide-react";
import { useEffect, useState } from "react";

type StatusPayload = {
  online?: boolean;
  label?: string;
  detail?: string;
  lastRunAt?: string | null;
};

export function WorkerStatus() {
  const [status, setStatus] = useState<StatusPayload>({
    online: false,
    label: "Worker…",
    detail: "Se verifică",
  });

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch("/api/leadradar/worker/status", {
          cache: "no-store",
        });
        const data = (await res.json()) as StatusPayload & { ok?: boolean };
        if (!cancelled && data.ok !== false) {
          setStatus(data);
        }
      } catch {
        if (!cancelled) {
          setStatus({
            online: false,
            label: "Worker offline",
            detail: "Nu răspunde",
          });
        }
      }
    }
    void load();
    const id = window.setInterval(load, 60_000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);

  const online = Boolean(status.online);
  const Icon = online ? Wifi : WifiOff;

  return (
    <div className="rounded-2xl bg-[var(--lr-bg-soft)] px-3 py-2.5">
      <p
        className="flex items-center gap-2 text-[11px] font-medium"
        title={status.detail}
      >
        <Icon
          className={`h-3.5 w-3.5 shrink-0 ${
            online ? "text-[var(--lr-ok)]" : "text-[var(--lr-warn)]"
          }`}
        />
        <span className={online ? "text-[var(--lr-fg)]" : "text-[var(--lr-muted)]"}>
          {status.label ?? (online ? "Worker online" : "Worker offline")}
        </span>
      </p>
      {status.detail ? (
        <p className="mt-1 truncate text-[10px] text-[var(--lr-muted)]">
          {status.detail}
        </p>
      ) : null}
    </div>
  );
}
