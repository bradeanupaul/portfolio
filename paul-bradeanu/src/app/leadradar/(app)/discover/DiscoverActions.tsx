"use client";

import { useState } from "react";
import { Loader2, Play } from "lucide-react";

export function DiscoverActions() {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function enqueue() {
    setPending(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch("/api/leadradar/jobs/enqueue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "discovery_stub",
          payload: { region: "RO", vertical: "hospitality" },
        }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !data.ok) {
        setError(data.message ?? "Nu am putut crea jobul.");
        return;
      }
      setMessage("Job pus pe coadă. Worker-ul îl preia la următorul tick.");
    } catch {
      setError("Rețeaua a eșuat.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mt-6 flex flex-col items-center gap-3">
      <button
        type="button"
        onClick={enqueue}
        disabled={pending}
        className="lr-btn lr-btn-primary disabled:opacity-60"
      >
        {pending ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
        ) : (
          <Play className="h-4 w-4" aria-hidden strokeWidth={2.2} />
        )}
        Pune job discovery pe coadă
      </button>
      {error ? (
        <p className="text-sm text-[var(--lr-danger)]" role="alert">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="text-sm text-[var(--lr-ok)]">{message}</p>
      ) : null}
    </div>
  );
}
