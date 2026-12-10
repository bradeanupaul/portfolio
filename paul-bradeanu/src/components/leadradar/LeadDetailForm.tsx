"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  CRM_STATUSES,
  CRM_STATUS_LABELS,
  type CrmStatus,
} from "@/lib/leadradar/crm-status";
import type { Business } from "@/lib/leadradar/types";
import { Select } from "@/components/leadradar/ui/Select";

type LeadDetailFormProps = {
  lead: Business;
};

export function LeadDetailForm({ lead }: LeadDetailFormProps) {
  const router = useRouter();
  const [crmStatus, setCrmStatus] = useState<CrmStatus>(lead.crmStatus);
  const [score, setScore] = useState(String(lead.score));
  const [phone, setPhone] = useState(lead.phone ?? "");
  const [email, setEmail] = useState(lead.email ?? "");
  const [pending, setPending] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onDelete() {
    if (
      !window.confirm(
        `Ștergi prospectul „${lead.name}”? Acțiunea scoate lead-ul din listă.`,
      )
    ) {
      return;
    }
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/leadradar/businesses/${lead.id}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !data.ok) {
        setError(data.message ?? "Ștergerea a eșuat.");
        return;
      }
      router.push("/leadradar/leads");
      router.refresh();
    } catch {
      setError("Rețeaua a eșuat la ștergere.");
    } finally {
      setDeleting(false);
    }
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    setMessage(null);
    try {
      const res = await fetch(`/api/leadradar/businesses/${lead.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          crmStatus,
          score: Number(score),
          phone: phone || undefined,
          email: email || undefined,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !data.ok) {
        setError(data.message ?? "Salvarea a eșuat.");
        return;
      }
      setMessage("Salvat.");
      router.refresh();
    } catch {
      setError("Rețeaua a eșuat.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex min-w-0 flex-col">
      <div>
        <h2 className="lr-section-title">Editează prospectul</h2>
        <p className="lr-section-hint">Status, scor și contact</p>
      </div>
      <div className="mt-4 grid gap-4 border-t border-[var(--lr-line-soft)] pt-3 sm:grid-cols-2">
        <Select
          id="crmStatus"
          label="Status"
          value={crmStatus}
          onChange={setCrmStatus}
          options={CRM_STATUSES.map((status) => ({
            value: status,
            label: CRM_STATUS_LABELS[status],
          }))}
        />
        <div>
          <label htmlFor="score" className="lr-field-label">
            Scor (0–100)
          </label>
          <input
            id="score"
            type="number"
            inputMode="numeric"
            min={0}
            max={100}
            value={score}
            onChange={(e) => setScore(e.target.value)}
            className="lr-input"
          />
        </div>
        <div>
          <label htmlFor="phone" className="lr-field-label">
            Telefon
          </label>
          <input
            id="phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="lr-input"
            autoComplete="tel"
          />
        </div>
        <div>
          <label htmlFor="email" className="lr-field-label">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="lr-input"
            autoComplete="email"
          />
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[var(--lr-line-soft)] pt-4">
        <button
          type="submit"
          disabled={pending || deleting}
          className="lr-btn lr-btn-primary disabled:opacity-60"
        >
          {pending ? "Salvez…" : "Salvează"}
        </button>
        <button
          type="button"
          disabled={pending || deleting}
          onClick={() => void onDelete()}
          className="lr-btn lr-btn-ghost disabled:opacity-60"
        >
          {deleting ? "Șterg…" : "Șterge prospect"}
        </button>
        {error ? (
          <p className="text-sm text-[var(--lr-danger)]" role="alert">
            {error}
          </p>
        ) : null}
        {message ? <p className="text-sm text-[var(--lr-ok)]">{message}</p> : null}
      </div>
    </form>
  );
}
