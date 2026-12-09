import { Search } from "lucide-react";
import { PageHeader } from "@/components/leadradar/PageHeader";
import { DiscoverActions } from "./DiscoverActions";

export const instant = false;

export default function LeadRadarDiscoverPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        kicker="Discovery"
        title="Căutare firme"
        subtitle="Aici pornești prospectarea automată — nu e căutarea din bara de sus."
      />

      <div className="lr-panel space-y-4 p-5">
        <h2 className="lr-section-title">Cum funcționează</h2>
        <ol className="list-decimal space-y-2.5 pl-5 text-sm text-[var(--lr-muted)]">
          <li>
            Apăsi „Pune job pe coadă”. Se creează un job de tip discovery în baza
            de date (ex. hospitality în RO).
          </li>
          <li>
            Worker-ul (cron Vercel zilnic sau{" "}
            <code className="rounded-full bg-[var(--lr-chip-bg)] px-2 py-0.5 text-xs">
              npm run leadradar:worker
            </code>{" "}
            local) preia jobul la tick.
          </li>
          <li>
            Când Places e activ, jobul caută firme pe Google și le adaugă în
            Prospecte. Acum e stub — jobul se înregistrează, rezultatele reale
            vin pe măsură ce legăm Places.
          </li>
          <li>
            Căutarea din navbar e altceva: filtrează rapid prospectele deja din
            CRM.
          </li>
        </ol>
      </div>

      <div className="lr-panel border-dashed px-6 py-12 text-center">
        <Search
          className="mx-auto mb-4 h-7 w-7 text-[var(--lr-accent-hover)]"
          aria-hidden
          strokeWidth={2.1}
        />
        <p className="text-base font-semibold">Pornește o căutare</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-[var(--lr-muted)]">
          Job pe coadă → worker → firme noi în CRM.
        </p>
        <DiscoverActions />
      </div>
    </div>
  );
}
