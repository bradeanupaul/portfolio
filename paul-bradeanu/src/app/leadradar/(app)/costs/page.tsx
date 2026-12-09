import { PageHeader } from "@/components/leadradar/PageHeader";
import { CostsPanel } from "@/components/leadradar/CostsPanel";
import { PageMotion } from "@/components/leadradar/ui/PageMotion";
import { listAiUsage } from "@/lib/leadradar/usage";

export const instant = false;

export default async function LeadRadarCostsPage() {
  const items = await listAiUsage({ limit: 500 });

  return (
    <PageMotion>
      <div className="mx-auto max-w-6xl space-y-6">
        <PageHeader
          kicker="Buget"
          title="Costuri AI"
          subtitle="Tokeni, tip de acțiune și cost exact în USD — filtrează pe perioadă, acțiune sau model."
        />
        <CostsPanel initialItems={items} />
      </div>
    </PageMotion>
  );
}
