import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, MessageCircle } from "lucide-react";
import { LeadAiPanel } from "@/components/leadradar/LeadAiPanel";
import { LeadDetailForm } from "@/components/leadradar/LeadDetailForm";
import { LeadNotesPanel } from "@/components/leadradar/LeadNotesPanel";
import { LocalDateTime } from "@/components/leadradar/LocalDateTime";
import { PageHeader } from "@/components/leadradar/PageHeader";
import { CRM_STATUS_LABELS } from "@/lib/leadradar/crm-status";
import { isGeminiConfigured } from "@/lib/leadradar/gemini";
import { isPageSpeedConfigured } from "@/lib/leadradar/pagespeed";
import {
  normalizeWebsiteUrl,
  whatsAppUrl,
} from "@/lib/leadradar/phone";
import { getBusinessById, listActivities, listNotes } from "@/lib/leadradar/store";

type PageProps = { params: Promise<{ id: string }> };

export const instant = false;

export default async function LeadRadarLeadDetailPage({ params }: PageProps) {
  const { id } = await params;
  const lead = await getBusinessById(id);
  if (!lead) notFound();

  const [notes, activities] = await Promise.all([
    listNotes(id).catch(() => []),
    listActivities(id).catch(() => []),
  ]);

  const siteUrl = normalizeWebsiteUrl(lead.website);
  const waUrl = whatsAppUrl(
    lead.phone,
    `Bună, vă contactez în legătură cu ${lead.name}.`,
  );

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href="/leadradar/leads"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--lr-muted)] hover:text-[var(--lr-accent-hover)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden strokeWidth={2.1} />
        Înapoi la listă
      </Link>

      <PageHeader
        kicker={CRM_STATUS_LABELS[lead.crmStatus]}
        title={lead.name}
        subtitle={
          [lead.city, lead.industry].filter(Boolean).join(" · ") ||
          "Fără detalii locație"
        }
        action={
          <div className="flex flex-wrap gap-2">
            {siteUrl ? (
              <a
                href={siteUrl}
                target="_blank"
                rel="noreferrer"
                className="lr-btn lr-btn-primary"
              >
                <ExternalLink className="h-4 w-4" aria-hidden strokeWidth={2.2} />
                Vezi site-ul
              </a>
            ) : null}
            {waUrl ? (
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                className="lr-btn lr-btn-ghost"
              >
                <MessageCircle className="h-4 w-4" aria-hidden strokeWidth={2.2} />
                WhatsApp
              </a>
            ) : null}
          </div>
        }
      />

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="lr-panel p-5">
          <h2 className="lr-section-title">Date firmă</h2>
          <p className="lr-section-hint mb-4">Contact și metadate</p>
          <dl className="space-y-3 text-sm">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
              <dt className="w-24 shrink-0 text-[var(--lr-muted)]">Website</dt>
              <dd className="min-w-0 flex-1 break-words font-semibold">
                {siteUrl ? (
                  <a
                    href={siteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[var(--lr-accent-hover)] hover:underline"
                  >
                    {lead.website}
                  </a>
                ) : (
                  "—"
                )}
                {siteUrl ? (
                  <a
                    href={siteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="lr-btn lr-btn-ghost mt-2 !h-9 !px-3 text-xs"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Deschide site-ul
                  </a>
                ) : null}
              </dd>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
              <dt className="w-24 shrink-0 text-[var(--lr-muted)]">Telefon</dt>
              <dd className="min-w-0 flex-1 font-semibold">
                {lead.phone ? (
                  <a href={`tel:${lead.phone}`} className="hover:underline">
                    {lead.phone}
                  </a>
                ) : (
                  "—"
                )}
                {waUrl ? (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="lr-btn lr-btn-primary mt-2 !h-9 !px-3 text-xs"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Deschide pe WhatsApp
                  </a>
                ) : null}
              </dd>
            </div>

            <InfoRow label="Email" value={lead.email ?? "—"} />
            <InfoRow label="Sursă" value={lead.source ?? "—"} />
            <InfoRow label="Scor" value={String(lead.score)} />
            <div className="flex gap-3 text-sm">
              <dt className="w-24 shrink-0 text-[var(--lr-muted)]">Modificat</dt>
              <dd className="min-w-0 font-semibold">
                <LocalDateTime value={lead.updatedAt} />
              </dd>
            </div>
          </dl>
          {lead.tags.length > 0 ? (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {lead.tags.map((tag) => (
                <span key={tag} className="lr-chip">
                  {tag}
                </span>
              ))}
            </div>
          ) : null}
        </div>
        <LeadDetailForm lead={lead} />
      </section>

      <LeadAiPanel
        lead={lead}
        pagespeedReady={isPageSpeedConfigured()}
        outreachReady={isGeminiConfigured("OUTREACH")}
      />

      <section className="grid gap-4 lg:grid-cols-2">
        <LeadNotesPanel businessId={lead.id} initialNotes={notes} />
        <div className="lr-panel p-5">
          <h2 className="lr-section-title">Istoric</h2>
          <p className="lr-section-hint mb-3">
            Schimbări de status și evenimente
          </p>
          <ul className="space-y-1">
            {activities.length === 0 ? (
              <li className="py-8 text-center text-sm text-[var(--lr-muted)]">
                Nicio schimbare înregistrată.
              </li>
            ) : (
              activities.map((a) => (
                <li key={a.id} className="lr-row !block">
                  <p className="text-sm font-medium">{a.summary}</p>
                  <p className="mt-1 text-[11px] text-[var(--lr-muted)]">
                    {a.activity_type} · <LocalDateTime value={a.created_at} />
                  </p>
                </li>
              ))
            )}
          </ul>
        </div>
      </section>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <dt className="w-24 shrink-0 text-[var(--lr-muted)]">{label}</dt>
      <dd className="min-w-0 break-words font-semibold">{value}</dd>
    </div>
  );
}
