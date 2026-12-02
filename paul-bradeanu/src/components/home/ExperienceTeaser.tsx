"use client";

import { BriefcaseBusiness } from "lucide-react";
import { ExperienceRoadmap } from "@/components/experience/ExperienceRoadmap";
import { Reveal } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/ButtonLink";

export function ExperienceTeaser() {
  return (
    <section className="section-y-lg border-y border-[var(--line-on-dark)] bg-[var(--bg-ink)]">
      <div className="container-shell">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
          <SectionHeading
            eyebrow="Experiență"
            title="Traiectorie profesională"
            description="Vodafone (vânzări). SR Solutions: produs full stack și integrări AI."
            className="max-w-2xl"
          />
          <Reveal className="shrink-0" delay={0.1}>
            <ButtonLink
              href="/experience"
              variant="secondary"
              icon={BriefcaseBusiness}
              showArrow
              className="w-full justify-center sm:w-auto"
            >
              Experiență completă
            </ButtonLink>
          </Reveal>
        </div>

        <ExperienceRoadmap compact className="mt-8 md:mt-10" />
      </div>
    </section>
  );
}
