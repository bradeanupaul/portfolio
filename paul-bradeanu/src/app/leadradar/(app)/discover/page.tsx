import { Search } from "lucide-react";
import { PageHeader } from "@/components/leadradar/PageHeader";
import { PageMotion } from "@/components/leadradar/ui/PageMotion";
import { DiscoverActions } from "./DiscoverActions";

export const instant = false;

export default function LeadRadarDiscoverPage() {
  return (
    <PageMotion>
      <div className="mx-auto max-w-3xl space-y-6">
        <PageHeader
          kicker="Discovery"
          title="Căutare firme"
          subtitle="Pui job pe coadă; worker-ul local sau cron-ul Vercel îl rulează"
        />

        <div className="lr-panel border-dashed px-6 py-14 text-center">
          <Search
            className="mx-auto mb-4 h-7 w-7 text-[var(--lr-accent-hover)]"
            aria-hidden
            strokeWidth={2.1}
          />
          <p className="text-base font-semibold">Coadă discovery</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--lr-muted)]">
            Local:{" "}
            <code className="rounded-full bg-[var(--lr-bg-soft)] px-2.5 py-0.5 text-xs">
              npm run leadradar:worker
            </code>
            . Pe Vercel: cron pe /api/leadradar/jobs/tick.
          </p>
          <DiscoverActions />
        </div>
      </div>
    </PageMotion>
  );
}
