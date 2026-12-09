import Link from "next/link";
import { ArrowRight, CircleDot, Globe2, Target, Users } from "lucide-react";
import { PageHeader } from "@/components/leadradar/PageHeader";
import { PageMotion } from "@/components/leadradar/ui/PageMotion";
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
    <PageMotion>
    <div className="mx-auto max-w-6xl space-y-8">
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

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Users}
          label="Prospecte"
          hint="Total în CRM"
          value={businesses.length}
        />
        <StatCard
          icon={Target}
          label="Scor ≥ 70"
          hint="Prioritate înaltă"
          value={highPriority}
        />
        <StatCard
          icon={Globe2}
          label="Fără website"
          hint="Oportunitate site"
          value={noWebsite}
        />
        <StatCard
          icon={CircleDot}
          label="Status Nou"
          hint="Necontactate"
          value={byStatus.nou ?? 0}
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-5">
        <div className="lr-panel p-5 lg:col-span-2">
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

        <div className="lr-panel p-5 lg:col-span-3">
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
      </section>
    </div>
    </PageMotion>
  );
}

function StatCard({
  label,
  hint,
  value,
  icon: Icon,
}: {
  label: string;
  hint: string;
  value: number;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}) {
  return (
    <div className="lr-stat p-4">
      <div className="relative z-[1] flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--lr-muted)]">
            {label}
          </p>
          <p className="mt-2 text-3xl font-bold tabular-nums tracking-tight">
            {value}
          </p>
          <p className="mt-1 text-xs text-[var(--lr-muted)]">{hint}</p>
        </div>
        <Icon
          className="mt-0.5 h-5 w-5 text-[var(--lr-accent-hover)]"
          aria-hidden
          strokeWidth={2.15}
        />
      </div>
    </div>
  );
}
