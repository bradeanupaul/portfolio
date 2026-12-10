import { LeadsTable } from "@/components/leadradar/LeadsTable";
import { PageHeader } from "@/components/leadradar/PageHeader";
import { listBusinesses } from "@/lib/leadradar/store";

export const instant = false;

export default async function LeadRadarLeadsPage() {
  const items = await listBusinesses();

  return (
    <div className="lr-page">
      <PageHeader
        kicker="CRM"
        title="Prospecte"
        subtitle="Sortate după oportunitate: scor mare = fără site sau site slab"
      />
      <LeadsTable initialItems={items} />
    </div>
  );
}
