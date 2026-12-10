import { PageHeader } from "@/components/leadradar/PageHeader";
import { isPlacesConfigured } from "@/lib/leadradar/places";
import { DiscoverClient } from "./DiscoverClient";

export const instant = false;

export default function LeadRadarDiscoverPage() {
  const placesReady = isPlacesConfigured();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        kicker="Discovery"
        title="Căutare firme"
        subtitle="Caută live, filtrează fără contact, rulează PageSpeed pe site-uri și sortează după oportunitate."
      />
      <DiscoverClient placesReady={placesReady} />
    </div>
  );
}
