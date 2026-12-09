"use client";

import { MessageCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  CRM_STATUSES,
  CRM_STATUS_LABELS,
  type CrmStatus,
} from "@/lib/leadradar/crm-status";
import { whatsAppUrl } from "@/lib/leadradar/phone";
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
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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
    <form onSubmit={onSubmit} className="lr-panel space-y-4 p-5">
      <div>
        <h2 className="lr-section-title">Editează prospectul</h2>
        <p className="lr-section-hint">Status, scor și contact</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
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
        <div className="space-y-1.5">
          <label htmlFor="score" className="text-sm font-semibold">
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
        <div className="space-y-1.5">
          <label htmlFor="phone" className="text-sm font-semibold">
            Telefon
          </label>
          <div className="flex gap-2">
            <input
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="lr-input min-w-0 flex-1"
            />
            {whatsAppUrl(phone) ? (
              <a
                href={whatsAppUrl(phone)!}
                target="_blank"
                rel="noreferrer"
                className="lr-btn lr-btn-ghost !px-3"
                title="Deschide pe WhatsApp"
                aria-label="Deschide pe WhatsApp"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
            ) : null}
          </div>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="email" className="text-sm font-semibold">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="lr-input"
          />
        </div>
      </div>
      {error ? (
        <p className="text-sm text-[var(--lr-danger)]" role="alert">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="text-sm text-[var(--lr-ok)]">{message}</p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="lr-btn lr-btn-primary disabled:opacity-60"
      >
        {pending ? "Salvez…" : "Salvează"}
      </button>
    </form>
  );
}
