import { PageHeader } from "@/components/leadradar/PageHeader";
import { PipelineBoard } from "@/components/leadradar/PipelineBoard";
import { PageMotion } from "@/components/leadradar/ui/PageMotion";
import { listBusinesses } from "@/lib/leadradar/store";

export const instant = false;

export default async function LeadRadarPipelinePage() {
  const businesses = await listBusinesses();

  return (
    <PageMotion>
      <div className="space-y-6">
        <PageHeader
          kicker="Vânzări"
          title="Pipeline"
          subtitle="Trage coloanele ca să le pui în ordinea ta. Deschide un prospect din card."
        />
        <PipelineBoard businesses={businesses} />
      </div>
    </PageMotion>
  );
}
