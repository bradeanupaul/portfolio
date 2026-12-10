import { PageHeader } from "@/components/leadradar/PageHeader";
import { PipelineBoard } from "@/components/leadradar/PipelineBoard";
import { Rise } from "@/components/leadradar/ui/rise";
import { listBusinesses } from "@/lib/leadradar/store";

export const instant = false;

export default async function LeadRadarPipelinePage() {
  const businesses = await listBusinesses();

  return (
    <div className="lr-page">
      <PageHeader
        kicker="Vânzări"
        title="Pipeline"
        subtitle="Trage prospectele între coloane ca pe Trello. Poți reordona și coloanele."
      />
      <Rise
        delay={0.08}
        className="lr-scroll-card-body lr-shadow-inset min-h-0 min-w-0 flex-1"
      >
        <PipelineBoard businesses={businesses} />
      </Rise>
    </div>
  );
}
