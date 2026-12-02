import Image from "next/image";
import {
  BriefcaseBusiness,
  Download,
  MessageCircle,
  Sparkles,
  Code2,
  Layers3,
} from "lucide-react";
import { educationEntries } from "@/data/experience";
import { Reveal, RevealItem, Stagger } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { BoldKeywords } from "@/components/ui/BoldKeywords";
import { SnapCarousel } from "@/components/ui/SnapCarousel";
import { buildMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site";

export const metadata = buildMetadata({
  title: "Despre",
  path: "/about",
  description:
    "Despre Paul Brădeanu: full-stack developer cu focus pe frontend, UX, arhitectură menținabilă și integrări AI.",
});

const aboutKeywords = [
  "frontend",
  "React",
  "Next.js",
  "TypeScript",
  "NestJS",
  "Spring Boot",
  "PostgreSQL",
  "AI",
  "interfață",
  "arhitectură",
  "backend",
  "utilizator",
  "automatizarea",
];

const focusKeywords = [
  "Fluxuri",
  "tipografie",
  "mobil",
  "Componente",
  "tipizate",
  "API-uri",
  "modele",
  "documente",
  "analiză",
  "validare",
  "automatizări",
];

const focusAreas = [
  {
    icon: Code2,
    title: "Calitate UX",
    text: "Fluxuri clare, tipografie lizibilă, stări vizibile și layout pe mobil gândit de la început.",
    image: "/images/about/about-ux-v2.jpg",
  },
  {
    icon: Layers3,
    title: "Arhitectură menținabilă",
    text: "Componente, date tipizate, API-uri explicite și decizii care rămân ușor de citit după câteva luni.",
    image: "/images/about/about-architecture-v2.jpg",
  },
  {
    icon: Sparkles,
    title: "AI pragmatic",
    text: "Integrez modele doar unde scurtează muncă reală: documente, analiză, validare asistată, automatizări.",
    image: "/images/about/about-ai-v2.jpg",
  },
] as const;

export default function AboutPage() {
  return (
    <div className="relative pb-10 pt-5 md:pb-14 md:pt-8 lg:pb-16 lg:pt-10">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(700px_300px_at_18%_0%,rgba(37,140,255,0.04),transparent_60%),radial-gradient(480px_240px_at_88%_12%,rgba(15,79,154,0.025),transparent_55%)]"
        aria-hidden
      />

      <div className="container-shell relative">
        <div
          id="profile"
          className="scroll-mt-24 lg:grid lg:grid-cols-[220px_1fr] lg:items-stretch lg:gap-10"
        >
          <div className="flex items-stretch gap-3.5 text-left sm:gap-5 lg:contents">
            <Reveal
              variant="scaleIn"
              className="relative w-[112px] shrink-0 self-start overflow-hidden rounded-2xl border border-white/10 sm:w-[148px] lg:mx-0 lg:h-auto lg:min-h-0 lg:w-full lg:max-w-none lg:self-stretch lg:rounded-2xl"
            >
              <div className="relative aspect-[4/5] w-full lg:absolute lg:inset-0 lg:aspect-auto">
                <Image
                  src="/images/paul/portrait.jpg"
                  alt="Portret Paul Brădeanu"
                  fill
                  priority
                  className="object-cover object-[50%_18%]"
                  sizes="(max-width: 640px) 112px, (max-width: 1024px) 148px, 220px"
                />
              </div>
            </Reveal>

            <Stagger
              className="flex min-w-0 flex-1 flex-col justify-between lg:hidden"
              stagger={0.05}
              wrap={false}
            >
              <div>
                <RevealItem as="p" variant="fadeLeft" className="eyebrow">
                  Despre
                </RevealItem>
                <RevealItem
                  as="h1"
                  className="mt-1.5 text-[1.25rem] font-semibold leading-tight tracking-tight text-[var(--ink-on-dark)]"
                >
                  {siteConfig.name}
                </RevealItem>
                <RevealItem as="p" className="mt-1 text-[11.5px] text-[var(--accent)]">
                  {siteConfig.roleShort}
                </RevealItem>
              </div>
              <RevealItem
                as="p"
                className="mt-2 text-[12px] leading-snug text-[var(--muted-on-dark)]"
              >
                <BoldKeywords
                  keywords={aboutKeywords}
                  text="Lucrez pe aplicații web, cu accent pe frontend: React, Next.js și TypeScript. Adaug backend în NestJS sau Spring Boot, PostgreSQL și integrări AI acolo unde automatizarea scurtează o operațiune."
                />
              </RevealItem>
            </Stagger>
          </div>

          <Stagger
            className="mt-4 flex flex-col justify-start lg:mt-0"
            stagger={0.055}
            delay={0.04}
            wrap={false}
          >
            <RevealItem
              as="p"
              variant="fadeLeft"
              className="eyebrow hidden lg:block"
            >
              Despre
            </RevealItem>
            <RevealItem
              as="h1"
              className="mt-2 hidden text-[clamp(1.9rem,3.4vw,2.9rem)] font-semibold tracking-tight text-[var(--ink-on-dark)] lg:block"
            >
              {siteConfig.name}
            </RevealItem>
            <RevealItem
              as="p"
              className="mt-1.5 hidden text-[var(--accent)] lg:block"
            >
              {siteConfig.role}
            </RevealItem>

            <RevealItem
              as="p"
              className="mt-4 hidden max-w-2xl text-base leading-relaxed text-[var(--muted-on-dark)] lg:block"
            >
              <BoldKeywords
                keywords={aboutKeywords}
                text="Lucrez pe aplicații web, cu accent pe frontend: React, Next.js și TypeScript. Adaug backend în NestJS sau Spring Boot, PostgreSQL și integrări AI acolo unde automatizarea scurtează o operațiune."
              />
            </RevealItem>
            <RevealItem
              as="p"
              className="mt-2.5 max-w-2xl text-[12px] leading-relaxed text-[var(--muted-on-dark)] md:mt-3 md:text-base"
            >
              <BoldKeywords
                keywords={aboutKeywords}
                text="Interfața și arhitectura stau la același standard. Un ecran frumos fără structură clară nu ține. Un backend solid fără grijă pentru utilizator, nici atât."
              />
            </RevealItem>
            <RevealItem className="mt-4 flex w-full flex-col gap-2 sm:mt-5">
              <ButtonLink
                href="/experience"
                icon={BriefcaseBusiness}
                showArrow
                className="min-w-0 w-full justify-center sm:w-auto sm:flex-none"
              >
                Experiență & studii
              </ButtonLink>
              <div className="flex w-full gap-2">
                <a
                  href={siteConfig.cvUrl}
                  download
                  className="btn btn-secondary min-w-0 flex-1 justify-center sm:flex-none"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden />
                  <span>Descarcă CV</span>
                </a>
                <ButtonLink
                  href="/contact"
                  variant="secondary"
                  icon={MessageCircle}
                  showArrow
                  className="min-w-0 flex-1 justify-center sm:flex-none"
                >
                  Contact
                </ButtonLink>
              </div>
            </RevealItem>
          </Stagger>
        </div>

        <div id="values" className="mt-8 scroll-mt-24 md:mt-14">
          <SnapCarousel
            ariaLabel="Focus profesional"
            trackClassName="max-md:-mx-3 max-md:px-3 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:snap-none md:pb-0"
            slideClassName="h-full md:w-auto md:min-w-0 md:shrink md:snap-none"
            dotsHideFrom="md"
          >
            {focusAreas.map((item) => (
              <RevealItem key={item.title} variant="scaleIn" className="h-full">
              <article
                className="group relative flex h-full min-h-[300px] flex-col overflow-hidden rounded-2xl border border-white/15 bg-black shadow-[0_14px_32px_rgba(4,10,18,0.28)] transition hover:-translate-y-0.5 hover:border-[var(--accent)]/35 md:min-h-[320px] md:rounded-[22px]"
              >
                {/* Full-bleed art, pushed low so it sits behind the copy */}
                <div className="pointer-events-none absolute inset-0">
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    className="object-cover object-[center_78%] scale-[1.08] transition duration-700 group-hover:scale-[1.12]"
                    sizes="(max-width: 768px) 80vw, 33vw"
                    unoptimized
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.22) 32%, rgba(0,0,0,0.35) 58%, rgba(0,0,0,0.78) 100%)",
                    }}
                    aria-hidden
                  />
                </div>

                <Stagger
                  className="relative z-10 mt-auto flex flex-1 flex-col justify-end p-5 md:p-6"
                  stagger={0.06}
                  delay={0.04}
                  wrap={false}
                >
                  <RevealItem
                    variant="pop"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[linear-gradient(145deg,#1476ef_0%,#258cff_55%,#3ea0ff_100%)] text-white shadow-[0_10px_24px_rgba(37,140,255,0.35)]"
                  >
                    <item.icon className="h-4 w-4" aria-hidden />
                  </RevealItem>
                  <RevealItem
                    as="h2"
                    className="mt-4 text-lg font-semibold text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] md:text-xl"
                  >
                    {item.title}
                  </RevealItem>
                  <RevealItem
                    as="p"
                    className="mt-2 text-sm leading-relaxed text-white/80 drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)]"
                  >
                    <BoldKeywords keywords={focusKeywords} text={item.text} />
                  </RevealItem>
                </Stagger>
              </article>
              </RevealItem>
            ))}
          </SnapCarousel>
        </div>

        <section id="cv" className="relative mt-10 scroll-mt-24 md:mt-16">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <RevealItem as="p" variant="fadeLeft" className="eyebrow">
                Formare
              </RevealItem>
              <RevealItem
                as="h2"
                delay={0.06}
                className="mt-1.5 text-xl font-semibold text-[var(--ink-on-dark)] md:mt-2 md:text-2xl"
              >
                Studii
              </RevealItem>
            </div>
            <RevealItem delay={0.1}>
              <a
                href={siteConfig.cvUrl}
                download
                className="inline-flex items-center gap-2 text-sm text-[var(--accent-hover)] transition hover:text-white"
              >
                <Download className="h-4 w-4" aria-hidden />
                CV PDF
              </a>
            </RevealItem>
          </div>

          <div className="mt-6 space-y-0 md:mt-8">
            {educationEntries.map((entry, i) => (
              <RevealItem
                key={entry.id}
                variant="fadeLeft"
                delay={0.08 + i * 0.08}
                className="relative grid gap-1.5 border-l border-white/12 py-4 pl-5 first:pt-1 last:pb-1 md:grid-cols-[140px_1fr] md:gap-6 md:py-5 md:pl-6"
              >
                <span
                  className="absolute -left-[5px] top-5 h-2.5 w-2.5 rounded-full bg-[var(--accent)] shadow-[0_0_0_4px_rgba(37,140,255,0.08)] md:top-6"
                  aria-hidden
                />
                <p className="font-semibold text-[15px] tracking-[0.14em] text-[var(--accent-hover)] md:pt-1 md:text-xs">
                  {entry.period}
                </p>
                <div>
                  <h3 className="text-base font-medium text-[var(--ink-on-dark)] md:text-lg">
                    {entry.degree}
                  </h3>
                  <p className="mt-0.5 text-sm text-[var(--muted-on-dark)]">
                    {entry.school}
                    {entry.faculty ? ` · ${entry.faculty}` : ""}
                  </p>
                  {entry.detail ? (
                    <p className="mt-1 text-sm text-[var(--muted-on-dark)]">
                      {entry.detail}
                    </p>
                  ) : null}
                </div>
              </RevealItem>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
