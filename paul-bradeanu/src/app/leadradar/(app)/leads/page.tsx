import { LeadsTable } from "@/components/leadradar/LeadsTable";
import { PageHeader } from "@/components/leadradar/PageHeader";
import { listBusinesses } from "@/lib/leadradar/store";

export const instant = false;

export default async function LeadRadarLeadsPage() {
  const items = await listBusinesses();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        kicker="CRM"
        title="Prospecte"
        subtitle="Sortate după oportunitate: scor mare = fără site sau site slab"
      />
      <LeadsTable initialItems={items} />
    </div>
  );
}
