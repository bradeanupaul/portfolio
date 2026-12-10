import { PageHeader } from "@/components/leadradar/PageHeader";
import { isPlacesConfigured } from "@/lib/leadradar/places";
import { DiscoverClient } from "./DiscoverClient";

export const instant = false;

export default function LeadRadarDiscoverPage() {
  const placesReady = isPlacesConfigured();

  return (
    <div className="w-full space-y-6">
      <PageHeader
        kicker="Discovery"
        title="Căutare firme"
        subtitle="Caută live, filtrează fără contact și sortează după oportunitate."
      />
      <DiscoverClient placesReady={placesReady} />
    </div>
  );
}
