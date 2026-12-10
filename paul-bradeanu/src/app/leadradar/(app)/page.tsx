import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/leadradar/PageHeader";
import { ArtStatCard } from "@/components/leadradar/ui/ArtStatCard";
import { RiseGroup, RiseItem } from "@/components/leadradar/ui/rise";
import {
  CRM_STATUSES,
  CRM_STATUS_LABELS,
  type CrmStatus,
} from "@/lib/leadradar/crm-status";
import { leadRadarStoreMode, listBusinesses } from "@/lib/leadradar/store";

export const instant = false;

export default async function LeadRadarOverviewPage() {
  const businesses = await listBusinesses();
  const mode = leadRadarStoreMode();
  const byStatus = CRM_STATUSES.reduce(
    (acc, status) => {
      acc[status] = businesses.filter((b) => b.crmStatus === status).length;
      return acc;
    },
    {} as Record<CrmStatus, number>,
  );
  const noWebsite = businesses.filter((b) => !b.website).length;
  const highPriority = businesses.filter((b) => (b.score ?? 0) >= 70).length;
  const recent = businesses.slice(0, 6);
  const maxStatus = Math.max(1, ...CRM_STATUSES.map((s) => byStatus[s]));

  return (
    <div className="lr-page-scroll">
      <PageHeader
        kicker="Prezentare"
        title="Dashboard"
        subtitle={`${businesses.length} prospecte · ${mode === "supabase" ? "sincronizate în cloud" : "salvare locală"}`}
        action={
          <Link href="/leadradar/leads" className="lr-btn lr-btn-primary">
            Deschide lista
            <ArrowRight className="h-4 w-4" aria-hidden strokeWidth={2.2} />
          </Link>
        }
      />

      <section className="lr-stat-row grid gap-4 overflow-visible sm:grid-cols-2 lg:grid-cols-4">
        <ArtStatCard
          index={0}
          image="/leadradar/lr-dash-prospects.jpg"
          label="Prospecte"
          value={String(businesses.length)}
          hint="Total în CRM"
        />
        <ArtStatCard
          index={1}
          image="/leadradar/lr-dash-score.jpg"
          label="Scor ≥ 70"
          value={String(highPriority)}
          hint="Prioritate înaltă"
        />
        <ArtStatCard
          index={2}
          image="/leadradar/lr-dash-website.jpg"
          label="Fără website"
          value={String(noWebsite)}
          hint="Oportunitate site"
        />
        <ArtStatCard
          index={3}
          image="/leadradar/lr-dash-new.jpg"
          label="Status Nou"
          value={String(byStatus.nou ?? 0)}
          hint="Necontactate"
        />
      </section>

      <RiseGroup className="grid gap-4 lg:grid-cols-5">
        <RiseItem className="h-full lg:col-span-2">
        <div className="lr-panel h-full p-5">
          <div className="mb-4">
            <h2 className="lr-section-title">Distribuție pe status</h2>
            <p className="lr-section-hint">Câte prospecte sunt în fiecare etapă</p>
          </div>
          <ul className="space-y-3.5">
            {CRM_STATUSES.map((status) => {
              const count = byStatus[status];
              const pct = Math.round((count / maxStatus) * 100);
              return (
                <li key={status}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="text-[var(--lr-muted)]">
                      {CRM_STATUS_LABELS[status]}
                    </span>
                    <span className="tabular-nums font-semibold">{count}</span>
                  </div>
                  <div className="lr-bar">
                    <span style={{ width: `${pct}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
        </RiseItem>

        <RiseItem className="h-full lg:col-span-3">
        <div className="lr-panel h-full p-5">
          <div className="mb-3 flex items-start justify-between gap-3">
            <div>
              <h2 className="lr-section-title">Ultimele actualizări</h2>
              <p className="lr-section-hint">Prospecte modificate recent</p>
            </div>
            <Link
              href="/leadradar/leads"
              className="text-xs font-semibold text-[var(--lr-accent-hover)] hover:underline"
            >
              Vezi toate
            </Link>
          </div>
          <ul className="space-y-1">
            {recent.length === 0 ? (
              <li className="py-10 text-center text-sm text-[var(--lr-muted)]">
                Niciun prospect încă.
              </li>
            ) : (
              recent.map((b) => (
                <li key={b.id}>
                  <Link href={`/leadradar/leads/${b.id}`} className="lr-row">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{b.name}</p>
                      <p className="truncate text-xs text-[var(--lr-muted)]">
                        {[b.city, b.county].filter(Boolean).join(", ") || "—"}
                        {" · "}
                        {CRM_STATUS_LABELS[b.crmStatus]}
                      </p>
                    </div>
                    <span className="lr-chip shrink-0 tabular-nums">
                      {b.score ?? 0}
                    </span>
                  </Link>
                </li>
              ))
            )}
          </ul>
        </div>
        </RiseItem>
      </RiseGroup>
    </div>
  );
}
