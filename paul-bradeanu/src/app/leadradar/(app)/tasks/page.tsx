import Link from "next/link";
import { CalendarClock } from "lucide-react";
import { PageHeader } from "@/components/leadradar/PageHeader";
import { CardMotion, Rise } from "@/components/leadradar/ui/rise";
import { listBusinesses } from "@/lib/leadradar/store";

export const instant = false;

export default async function LeadRadarTasksPage() {
  const businesses = await listBusinesses();
  const followUps = businesses
    .filter((b) => {
      const next = b.metadata?.nextFollowUp;
      return typeof next === "string" && next.length > 0;
    })
    .slice(0, 40);

  const needsContact = businesses
    .filter((b) => b.crmStatus === "nou" || b.crmStatus === "contactat")
    .slice(0, 40);

  return (
    <div className="lr-page">
      <PageHeader
        kicker="Acțiuni"
        title="Follow-up"
        subtitle="De sunat acum și datele programate pe prospecte"
      />

      {followUps.length === 0 && needsContact.length === 0 ? (
        <Rise delay={0.06} className="lr-panel border-dashed px-6 py-16 text-center">
          <CalendarClock
            className="mx-auto mb-4 h-7 w-7 text-[var(--lr-accent-hover)]"
            aria-hidden
            strokeWidth={2.1}
          />
          <p className="text-base font-semibold">Nimic de făcut acum</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--lr-muted)]">
            Setează un follow-up pe un prospect sau mută statusul în Nou /
            Contactat.
          </p>
        </Rise>
      ) : (
        <div className="grid min-h-0 flex-1 gap-4 lg:grid-cols-2">
          <TaskList
            index={0}
            title="De contactat"
            hint="Status Nou sau Contactat"
            empty="Nimeni în Nou / Contactat"
            items={needsContact.map((b) => ({
              id: b.id,
              title: b.name,
              meta: [b.city, b.phone].filter(Boolean).join(" · ") || "—",
            }))}
          />
          <TaskList
            index={1}
            title="Programate"
            hint="Follow-up setat pe lead"
            empty="Niciun follow-up setat"
            items={followUps.map((b) => ({
              id: b.id,
              title: b.name,
              meta: String(b.metadata?.nextFollowUp ?? ""),
            }))}
          />
        </div>
      )}
    </div>
  );
}

function TaskList({
  title,
  hint,
  empty,
  items,
  index = 0,
}: {
  title: string;
  hint: string;
  empty: string;
  items: { id: string; title: string; meta: string }[];
  index?: number;
}) {
  return (
    <CardMotion
      as="section"
      index={index}
      baseDelay={0.06}
      className="lr-panel lr-scroll-card min-h-0 p-0"
    >
      <header className="shrink-0 border-b border-[var(--lr-line-soft)] px-4 py-3.5">
        <h2 className="lr-section-title">{title}</h2>
        <p className="lr-section-hint">{hint}</p>
      </header>
      <ul className="lr-scroll-card-body space-y-1 px-2 py-2">
        {items.length === 0 ? (
          <li className="px-2 py-8 text-center text-sm text-[var(--lr-muted)]">
            {empty}
          </li>
        ) : (
          items.map((item) => (
            <li key={item.id}>
              <Link href={`/leadradar/leads/${item.id}`} className="lr-row">
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="mt-0.5 text-xs text-[var(--lr-muted)]">
                    {item.meta}
                  </p>
                </div>
              </Link>
            </li>
          ))
        )}
      </ul>
    </CardMotion>
  );
}
