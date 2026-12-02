import Image from "next/image";
import {
  BriefcaseBusiness,
  Database,
  FileSearch,
  ShieldCheck,
  Workflow,
} from "lucide-react";
import { softwareProjects } from "@/data/experience";
import { Reveal, RevealItem, Stagger } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { IconFeature } from "@/components/ui/IconFeature";
import { TechBadge } from "@/components/ui/TechBadge";
import { BoldKeywords } from "@/components/ui/BoldKeywords";
import { SnapCarousel } from "@/components/ui/SnapCarousel";

const featureSets: Record<string, { icon: typeof FileSearch; label: string }[]> = {
  "invoice-extractor": [
    { icon: FileSearch, label: "Extracție asistată de AI" },
    { icon: ShieldCheck, label: "Validare umană și izolare pe tenant" },
    { icon: Workflow, label: "Procesare pe loturi" },
    { icon: Database, label: "Stocare și export CSV" },
  ],
  "finance-advisor": [
    { icon: Database, label: "Servicii REST pe Spring Boot" },
    { icon: Workflow, label: "Cheltuieli, bugete, rapoarte" },
    { icon: ShieldCheck, label: "Documentație OpenAPI" },
    { icon: FileSearch, label: "PostgreSQL ca sursă de adevăr" },
  ],
};

export function SoftwareProjects() {
  return (
    <section id="software" className="section-y-lg scroll-mt-24 border-y border-white/5 bg-black">
      <div className="container-shell">
        <SectionHeading
          eyebrow="Software"
          title="Proiecte de inginerie"
          description="Platforme cu backend, AI și logică de business, separate de site-urile demo."
        />

        <SnapCarousel
          className="mt-8 md:mt-12"
          ariaLabel="Proiecte software"
          trackClassName="max-lg:-mx-3 max-lg:px-3 lg:flex-col lg:gap-7 lg:overflow-visible lg:snap-none lg:pb-0"
          slideClassName="max-lg:w-[min(calc(100vw-2.5rem),380px)] lg:w-full lg:shrink lg:snap-none"
        >
          {softwareProjects.map((project, index) => {
            const image =
              project.id === "invoice-extractor"
                ? "/images/software/invoice-soft-v5.jpg"
                : "/images/software/finance-soft-v6.jpg";
            const features = featureSets[project.id] ?? [];
            const textOnRight = index % 2 === 1;
            const gradient = textOnRight
              ? "linear-gradient(270deg, rgba(7,14,24,0.96) 0%, rgba(7,14,24,0.9) 40%, rgba(7,14,24,0.35) 68%, transparent 88%)"
              : "linear-gradient(90deg, rgba(7,14,24,0.96) 0%, rgba(7,14,24,0.9) 40%, rgba(7,14,24,0.35) 68%, transparent 88%)";

            return (
              <Reveal
                key={project.id}
                as="article"
                variant="scaleIn"
                className="group relative min-h-[440px] overflow-hidden rounded-[22px] border border-white/15 bg-[#070e18] md:min-h-[420px] md:rounded-[28px]"
              >
                <Image
                  src={image}
                  alt=""
                  fill
                  className={`object-cover transition duration-700 group-hover:scale-[1.03] ${
                    textOnRight ? "object-left" : "object-right"
                  }`}
                  sizes="(max-width: 1024px) 90vw, 1100px"
                  unoptimized
                />
                <div
                  className="absolute inset-0 lg:hidden"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(7,14,24,0.35) 0%, rgba(7,14,24,0.82) 48%, rgba(7,14,24,0.96) 100%)",
                  }}
                  aria-hidden
                />
                <div
                  className="absolute inset-0 hidden lg:block"
                  style={{ background: gradient }}
                  aria-hidden
                />
                <Stagger
                  className={`relative z-10 flex min-h-[440px] flex-col justify-end p-5 sm:p-6 md:min-h-[420px] md:p-8 lg:justify-center ${
                    textOnRight ? "lg:ml-auto lg:items-end lg:text-right" : "lg:mr-auto"
                  } lg:w-[min(100%,58%)]`}
                  stagger={0.05}
                  delay={0.06}
                  wrap={false}
                >
                  <RevealItem
                    as="p"
                    variant="fadeLeft"
                    className="text-[15px] font-semibold tracking-[0.16em] text-[var(--accent-hover)] md:text-xs"
                  >
                    {project.role}
                  </RevealItem>
                  <RevealItem
                    as="h3"
                    className="mt-2 text-[1.25rem] font-semibold text-white md:text-3xl"
                  >
                    {project.name}
                  </RevealItem>
                  <RevealItem
                    as="p"
                    className={`mt-3 text-sm text-white/75 md:mt-4 md:text-base ${
                      textOnRight ? "lg:ml-auto" : ""
                    } max-w-xl`}
                  >
                    <BoldKeywords text={project.summary} />
                  </RevealItem>
                  <RevealItem
                    className={`mt-4 hidden space-y-3 sm:block md:mt-6 ${
                      textOnRight ? "lg:[&_.icon-feature]:flex-row-reverse" : ""
                    }`}
                  >
                    <Stagger stagger={0.045} delay={0} itemVariant="fadeLeft">
                      {features.map((item) => (
                        <IconFeature
                          key={item.label}
                          icon={item.icon}
                          label={item.label}
                        />
                      ))}
                    </Stagger>
                  </RevealItem>
                  <RevealItem
                    className={`mt-4 flex flex-wrap gap-1.5 md:mt-5 md:gap-2 ${
                      textOnRight ? "lg:justify-end" : ""
                    }`}
                  >
                    <Stagger
                      className="flex flex-wrap gap-1.5 md:gap-2"
                      stagger={0.035}
                      delay={0}
                      itemVariant="pop"
                      itemClassName="!min-w-0"
                    >
                      {project.stack.map((tech) => (
                        <TechBadge key={tech} name={tech} />
                      ))}
                    </Stagger>
                  </RevealItem>
                </Stagger>
              </Reveal>
            );
          })}
        </SnapCarousel>

        <Reveal className="mt-5 md:mt-8" delay={0.08}>
          <ButtonLink
            href="/experience"
            variant="ghost"
            icon={BriefcaseBusiness}
            showArrow
            className="w-full justify-center !px-0 sm:w-auto"
          >
            Detalii în pagina de experiență
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}
