"use client";

import Image from "next/image";
import { CheckCircle2, Code2, Compass, PenTool } from "lucide-react";
import { RevealItem, Stagger } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SnapCarousel } from "@/components/ui/SnapCarousel";

const phases = [
  {
    step: "01",
    title: "Descoperire",
    text: "Clarific obiectivul, audiența și constrângerile. Separ ce trebuie livrat acum de ce poate aștepta.",
    icon: Compass,
    image: "/images/process/discovery-soft.jpg",
    accent: "#258cff",
  },
  {
    step: "02",
    title: "Design și arhitectură",
    text: "Stabilesc ritmul vizual, fluxurile și stările. Interfața trebuie să fie clară înainte să crească complexitatea.",
    icon: PenTool,
    image: "/images/process/design-soft.jpg",
    accent: "#55b6ff",
  },
  {
    step: "03",
    title: "Implementare",
    text: "Construiesc frontend și servicii API cu tipuri, validare și structură menținabilă. Integrez AI doar unde reduce muncă reală.",
    icon: Code2,
    image: "/images/process/engineering-soft.jpg",
    accent: "#3ea0ff",
  },
  {
    step: "04",
    title: "Testare și lansare",
    text: "Verific responsive, accesibilitate, formulare și deploy. Documentez ce rămâne de urmat.",
    icon: CheckCircle2,
    image: "/images/process/qa-soft.jpg",
    accent: "#7eb8ff",
  },
];

export function EngineeringApproach() {
  return (
    <section id="approach" className="section-y-lg scroll-mt-24 border-y border-[var(--line-on-dark)] bg-[var(--bg-ink)]">
      <div className="container-shell">
        <SectionHeading
          eyebrow="Cum lucrez"
          title="De la brief la lansare"
          description="Patru etape concrete, cu rezultate vizibile la fiecare pas."
        />

        <SnapCarousel
          className="mt-8 md:mt-10"
          ariaLabel="Etape de lucru"
          trackClassName="max-lg:-mx-3 max-lg:px-3 lg:grid lg:grid-cols-2 lg:items-stretch lg:gap-5 lg:overflow-visible lg:snap-none lg:pb-0 xl:grid-cols-4"
          slideClassName="h-full max-lg:w-[min(calc(100vw-2.5rem),300px)] lg:w-auto lg:min-w-0 lg:shrink lg:snap-none"
        >
          {phases.map((phase) => {
            const Icon = phase.icon;
            return (
              <article
                key={phase.step}
                className="group relative flex h-full min-h-[400px] flex-col overflow-visible rounded-[22px] border border-white/15 shadow-[0_18px_44px_rgba(4,10,18,0.3)] transition hover:-translate-y-1 hover:border-[var(--accent)]/35 md:min-h-[440px] md:rounded-[24px]"
              >
                <div className="absolute inset-0 overflow-hidden rounded-[22px] md:rounded-[24px]">
                  <Image
                    src={phase.image}
                    alt=""
                    fill
                    className="object-cover object-[center_25%] transition duration-700 group-hover:scale-[1.05]"
                    sizes="(max-width: 1024px) 82vw, (max-width: 1280px) 50vw, 25vw"
                    unoptimized
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.45) 38%, rgba(0,0,0,0.92) 78%, #000 100%)",
                    }}
                    aria-hidden
                  />
                </div>

                <span
                  className="pointer-events-none absolute -top-3 left-3 z-20 font-display text-[clamp(3.4rem,8vw,4.6rem)] font-semibold leading-none tracking-[-0.06em] text-white/[0.14] md:-top-4 md:left-4"
                  aria-hidden
                >
                  {phase.step}
                </span>

                <div className="relative z-10 mt-auto flex h-full flex-1 flex-col p-5 pt-14 sm:p-6 sm:pt-16">
                  <RevealItem
                    variant="pop"
                    className="mb-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-black/45 text-white backdrop-blur-sm"
                  >
                    <Icon
                      className="h-6 w-6"
                      style={{ color: phase.accent }}
                      aria-hidden
                    />
                  </RevealItem>

                  <Stagger
                    className="mt-6 flex min-h-[148px] flex-col justify-end"
                    stagger={0.055}
                    delay={0.05}
                    wrap={false}
                  >
                    <RevealItem
                      as="h3"
                      className="min-h-[1.75rem] text-base font-semibold text-white sm:min-h-[1.875rem] sm:text-lg"
                    >
                      {phase.title}
                    </RevealItem>
                    <RevealItem
                      as="p"
                      className="mt-2 min-h-[4.5rem] text-sm leading-relaxed text-white/75"
                    >
                      {phase.text}
                    </RevealItem>
                  </Stagger>
                </div>
              </article>
            );
          })}
        </SnapCarousel>
      </div>
    </section>
  );
}
