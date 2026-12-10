import { z } from "zod";

export const CRM_STATUSES = [
  "nou",
  "contactat",
  "calificat",
  "oferta",
  "castigat",
  "pierdut",
  "amanat",
  "indisponibil",
] as const;

export const crmStatusSchema = z.enum(CRM_STATUSES);

export type CrmStatus = z.infer<typeof crmStatusSchema>;

export const CRM_STATUS_LABELS: Record<CrmStatus, string> = {
  nou: "Nou",
  contactat: "Contactat",
  calificat: "Calificat",
  oferta: "Ofertă",
  castigat: "Câștigat",
  pierdut: "Pierdut",
  amanat: "Amânat",
  indisponibil: "Indisponibil",
};

/** Soft pills — readable in dark + light via theme tokens where possible */
export const CRM_STATUS_COLORS: Record<CrmStatus, string> = {
  nou: "bg-[var(--lr-bg-soft)] text-[var(--lr-muted)]",
  contactat: "bg-[var(--lr-accent-soft)] text-[var(--lr-accent)]",
  calificat: "bg-[color-mix(in_srgb,var(--lr-accent)_18%,transparent)] text-[var(--lr-accent-hover)]",
  oferta: "bg-[color-mix(in_srgb,var(--lr-warn)_18%,transparent)] text-[var(--lr-warn)]",
  castigat: "bg-[color-mix(in_srgb,var(--lr-ok)_18%,transparent)] text-[var(--lr-ok)]",
  pierdut: "bg-[color-mix(in_srgb,var(--lr-danger)_18%,transparent)] text-[var(--lr-danger)]",
  amanat: "bg-[color-mix(in_srgb,var(--lr-warn)_12%,transparent)] text-[var(--lr-muted)]",
  indisponibil: "bg-[color-mix(in_srgb,var(--lr-muted)_22%,transparent)] text-[var(--lr-muted)]",
};

export function crmStatusLabel(status: CrmStatus): string {
  return CRM_STATUS_LABELS[status] ?? status;
}
