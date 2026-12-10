import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, MapPin, MessageCircle } from "lucide-react";
import { LeadAiPanel } from "@/components/leadradar/LeadAiPanel";
import { LeadPageSpeedPanel } from "@/components/leadradar/LeadPageSpeedPanel";
import { Rise } from "@/components/leadradar/ui/rise";
import { LeadDetailForm } from "@/components/leadradar/LeadDetailForm";
import { LeadNotesPanel } from "@/components/leadradar/LeadNotesPanel";
import { LeadPlacePhoto } from "@/components/leadradar/LeadPlacePhoto";
import { LocalDateTime } from "@/components/leadradar/LocalDateTime";
import {
  CRM_STATUS_COLORS,
  CRM_STATUS_LABELS,
} from "@/lib/leadradar/crm-status";
import { TagLabel } from "@/lib/leadradar/labels";
import { isGeminiConfigured } from "@/lib/leadradar/gemini";
import { isPageSpeedConfigured } from "@/lib/leadradar/pagespeed";
import { normalizeWebsiteUrl, whatsAppUrl } from "@/lib/leadradar/phone";
import {
  getBusinessById,
  listActivities,
  listNotes,
} from "@/lib/leadradar/store";
import type { Business } from "@/lib/leadradar/types";

type PageProps = { params: Promise<{ id: string }> };

export const instant = false;

const ACTIVITY_LABELS: Record<string, string> = {
  pagespeed: "PageSpeed",
  outreach_ai: "Outreach",
  status_change: "Status",
};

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
  const photoUrl = safeHttpUrl(metaString(lead.metadata, "photoUrl"));
  const photoName = metaString(lead.metadata, "photoName");
  const address = metaString(lead.metadata, "address");
  const mapsUrl = safeHttpUrl(metaString(lead.metadata, "mapsUrl"));
  const rating = metaNumber(lead.metadata, "rating");
  const reviewCount = metaNumber(lead.metadata, "userRatingCount");
  const photoAlt =
    photoName && !photoName.includes("/")
      ? photoName
      : `Fotografie ${lead.name}`;

  return (
    <div className="lr-page-scroll gap-5">
      <Link
        href="/leadradar/leads"
        className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-[var(--lr-muted)] hover:text-[var(--lr-accent-hover)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden strokeWidth={2.1} />
        Înapoi la listă
      </Link>

      <Rise delay={0.04}>
      <header className="lr-panel lr-lead-hero">
        {photoUrl ? <LeadPlacePhoto src={photoUrl} alt={photoAlt} /> : null}
        <div className="lr-lead-hero-body">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`lr-status ${CRM_STATUS_COLORS[lead.crmStatus]}`}>
              {CRM_STATUS_LABELS[lead.crmStatus]}
            </span>
            <span
              className="lr-score"
              title="Scor oportunitate — mai mare = firmă mai slab digital"
            >
              <strong>{lead.score}</strong>
              oport.
            </span>
          </div>
          <div className="min-w-0">
            <h1 className="lr-title">{lead.name}</h1>
            <p className="lr-subtitle">{locationLine(lead)}</p>
          </div>
          {siteUrl || waUrl || mapsUrl ? (
            <div className="lr-lead-actions">
              {siteUrl ? (
                <a
                  href={siteUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="lr-btn lr-btn-primary"
                >
                  <ExternalLink
                    className="h-4 w-4"
                    aria-hidden
                    strokeWidth={2.2}
                  />
                  Vezi site-ul
                </a>
              ) : null}
              {mapsUrl ? (
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="lr-btn lr-btn-ghost"
                >
                  <MapPin className="h-4 w-4" aria-hidden strokeWidth={2.2} />
                  Deschide pe Google Maps
                </a>
              ) : null}
              {waUrl ? (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="lr-btn lr-btn-ghost"
                >
                  <MessageCircle
                    className="h-4 w-4"
                    aria-hidden
                    strokeWidth={2.2}
                  />
                  WhatsApp
                </a>
              ) : null}
            </div>
          ) : null}
        </div>
      </header>
      </Rise>

      <Rise delay={0.1}>
      <section className="lr-panel lr-duo relative z-20" aria-label="Contact și editare">
        <div className="min-w-0">
          <h2 className="lr-section-title">Contact</h2>
          <p className="lr-section-hint">Date firmă</p>
          <dl className="lr-facts">
            <Fact label="Website">
              {siteUrl ? (
                <WebsiteValue raw={lead.website} href={siteUrl} />
              ) : (
                "—"
              )}
            </Fact>
            <Fact label="Telefon">
              {lead.phone ? (
                <a href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`}>
                  {lead.phone}
                </a>
              ) : (
                "—"
              )}
            </Fact>
            <Fact label="Email">
              {lead.email ? (
                <a href={`mailto:${lead.email}`}>{lead.email}</a>
              ) : (
                "—"
              )}
            </Fact>
            {address || mapsUrl ? (
              <Fact label="Adresă">
                {mapsUrl ? (
                  <a href={mapsUrl} target="_blank" rel="noreferrer">
                    {address ?? "Google Maps"}
                  </a>
                ) : (
                  address
                )}
              </Fact>
            ) : null}
            {rating != null ? (
              <Fact label="Rating">
                {formatPlaceRating(rating, reviewCount)}
              </Fact>
            ) : null}
            <Fact label="Sursă">{lead.source ?? "—"}</Fact>
            <Fact label="Modificat">
              <LocalDateTime value={lead.updatedAt} />
            </Fact>
            {lead.tags.length > 0 ? (
              <div className="lr-fact">
                <dt>Etichete</dt>
                <dd className="flex flex-wrap gap-1.5">
                  {lead.tags.map((tag) => (
                    <span key={tag} className="lr-chip">
                      <TagLabel tag={tag} />
                    </span>
                  ))}
                </dd>
              </div>
            ) : null}
          </dl>
        </div>
        <LeadDetailForm lead={lead} />
      </section>
      </Rise>

      <Rise delay={0.16}>
      <LeadAiPanel
        lead={lead}
        outreachReady={isGeminiConfigured("OUTREACH")}
      />
      </Rise>

      <Rise delay={0.22}>
      <section
        className="lr-panel lr-panel-quiet lr-duo"
        aria-label="Note și PageSpeed"
      >
        <LeadNotesPanel businessId={lead.id} initialNotes={notes} />
        <LeadPageSpeedPanel
          lead={lead}
          pagespeedReady={isPageSpeedConfigured()}
          embedded
        />
      </section>
      </Rise>

      <Rise delay={0.28}>
      <section className="lr-panel lr-panel-quiet" aria-label="Istoric">
        <div className="px-5 py-5">
          <h2 className="lr-section-title">Istoric</h2>
          <p className="lr-section-hint">Schimbări de status și evenimente</p>
          {activities.length === 0 ? (
            <p className="lr-empty">Nicio schimbare înregistrată.</p>
          ) : (
            <ul className="lr-timeline">
              {activities.map((activity) => (
                <li key={activity.id}>
                  <p className="text-sm font-medium leading-snug">
                    {activity.summary}
                  </p>
                  <p className="mt-1 text-[11px] text-[var(--lr-muted)]">
                    {activityLabel(activity.activity_type)}
                    {" · "}
                    <LocalDateTime value={activity.created_at} />
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
      </Rise>
    </div>
  );
}

function Fact({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="lr-fact">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function locationLine(lead: Business): string {
  const place = lead.city?.trim() || lead.county?.trim() || "";
  const industry = lead.industry?.trim() ?? "";
  return [place, industry].filter(Boolean).join(" · ") || "Fără detalii locație";
}

function metaString(
  metadata: Business["metadata"] | null | undefined,
  key: string,
): string | null {
  const value = metadata?.[key];
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function metaNumber(
  metadata: Business["metadata"] | null | undefined,
  key: string,
): number | null {
  const value = metadata?.[key];
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return null;
}

function safeHttpUrl(value: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.href;
  } catch {
    return null;
  }
}

function WebsiteValue({
  raw,
  href,
}: {
  raw: string | null | undefined;
  href: string;
}) {
  const parts = websiteParts(raw, href);
  return (
    <a href={href} target="_blank" rel="noreferrer" title={href} className="lr-url">
      <span className="lr-url-host">{parts.host}</span>
      {parts.path ? <span className="lr-url-path">{parts.path}</span> : null}
    </a>
  );
}

function websiteParts(
  raw: string | null | undefined,
  normalized: string,
): { host: string; path: string } {
  try {
    const url = new URL(normalized);
    const host = url.hostname.replace(/^www\./, "");
    const path = `${url.pathname}${url.search}`.replace(/\/$/, "");
    return { host, path };
  } catch {
    return { host: raw?.trim() || normalized, path: "" };
  }
}

function formatPlaceRating(rating: number, reviews: number | null): string {
  const score = rating.toLocaleString("ro-RO", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  if (reviews == null) return `${score} / 5`;
  const count = Math.round(reviews);
  const noun = count === 1 ? "recenzie" : "recenzii";
  return `${score} / 5 · ${count.toLocaleString("ro-RO")} ${noun}`;
}

function activityLabel(type: string): string {
  return ACTIVITY_LABELS[type] ?? type.replaceAll("_", " ");
}
