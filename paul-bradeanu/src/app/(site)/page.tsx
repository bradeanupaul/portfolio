import { AboutTeaser } from "@/components/home/AboutTeaser";
import { ContactCTA } from "@/components/home/ContactCTA";
import { EngineeringApproach } from "@/components/home/EngineeringApproach";
import { ExperienceTeaser } from "@/components/home/ExperienceTeaser";
import { HomeHero } from "@/components/home/HomeHero";
import { SelectedWork } from "@/components/home/SelectedWork";
import { ServicesTeaser } from "@/components/home/ServicesTeaser";
import { SoftwareProjects } from "@/components/home/SoftwareProjects";
import { Toolkit } from "@/components/home/Toolkit";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  path: "/",
  description:
    "Paul Brădeanu. Aplicații web în React și Next.js. Full-stack, focus frontend. Integrări LLM.",
});

export default function HomePage() {
  return (
    <>
      <HomeHero />
      <SelectedWork />
      <EngineeringApproach />
      <AboutTeaser />
      <ExperienceTeaser />
      <Toolkit />
      <SoftwareProjects />
      <ServicesTeaser />
      <ContactCTA />
    </>
  );
}
