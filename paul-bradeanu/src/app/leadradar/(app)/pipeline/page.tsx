import Link from "next/link";
import { PageHeader } from "@/components/leadradar/PageHeader";
import { PageMotion } from "@/components/leadradar/ui/PageMotion";
import {
  CRM_STATUSES,
  CRM_STATUS_LABELS,
} from "@/lib/leadradar/crm-status";
import { listBusinesses } from "@/lib/leadradar/store";

export const instant = false;

export default async function LeadRadarPipelinePage() {
  const businesses = await listBusinesses();

  return (
    <PageMotion>
      <div className="space-y-6">
        <PageHeader
          kicker="Flux"
          title="Pipeline"
          subtitle="Prospecte pe status — toate coloanele pe ecran, fără scroll orizontal"
        />
        <div className="lr-pipeline">
          {CRM_STATUSES.map((status) => {
            const items = businesses.filter((b) => b.crmStatus === status);
            return (
              <section key={status} className="lr-panel min-w-0 overflow-hidden p-0">
                <header className="flex items-center justify-between px-3.5 py-3">
                  <h2 className="text-xs font-bold uppercase tracking-[0.08em] text-[var(--lr-muted)]">
                    {CRM_STATUS_LABELS[status]}
                  </h2>
                  <span className="lr-chip tabular-nums">{items.length}</span>
                </header>
                <ul className="space-y-2 px-2.5 pb-3">
                  {items.length === 0 ? (
                    <li className="rounded-2xl bg-[var(--lr-bg-soft)] px-3 py-8 text-center text-xs text-[var(--lr-muted)]">
                      Gol
                    </li>
                  ) : (
                    items.map((b) => (
                      <li key={b.id}>
                        <Link
                          href={`/leadradar/leads/${b.id}`}
                          className="block rounded-2xl bg-[var(--lr-bg-soft)] px-3 py-2.5 transition hover:ring-1 hover:ring-[color-mix(in_srgb,var(--lr-accent)_45%,transparent)]"
                        >
                          <p className="truncate text-sm font-semibold">{b.name}</p>
                          <p className="mt-0.5 truncate text-xs text-[var(--lr-muted)]">
                            {[b.city, b.county].filter(Boolean).join(", ")}
                            {b.score != null ? ` · ${b.score}` : ""}
                          </p>
                        </Link>
                      </li>
                    ))
                  )}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
    </PageMotion>
  );
}
