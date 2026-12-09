import { LeadsTable } from "@/components/leadradar/LeadsTable";
import { PageHeader } from "@/components/leadradar/PageHeader";
import { PageMotion } from "@/components/leadradar/ui/PageMotion";
import { listBusinesses } from "@/lib/leadradar/store";

export const instant = false;

export default async function LeadRadarLeadsPage() {
  const items = await listBusinesses();

  return (
    <PageMotion>
      <div className="mx-auto max-w-6xl space-y-6">
        <PageHeader
          kicker="CRM"
          title="Prospecte"
          subtitle="Listează, filtrează pe status și adaugă firme noi în CRM"
        />
        <LeadsTable initialItems={items} />
      </div>
    </PageMotion>
  );
}
