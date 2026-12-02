"use client";

import Image from "next/image";
import { RevealItem, Stagger } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SnapCarousel } from "@/components/ui/SnapCarousel";

const phases = [
  {
    step: "01",
    title: "Descoperire",
    text: "Clarific obiectivul, audiența și constrângerile. Separ ce trebuie livrat acum de ce poate aștepta.",
    image: "/images/process/discovery-soft-v8.jpg",
    // Subject sits lower in source — nudge up
    imageClass: "object-[center_64%] scale-[1.16] -translate-y-[6%]",
  },
  {
    step: "02",
    title: "Design și arhitectură",
    text: "Stabilesc layout-ul, fluxurile și stările. Interfața trebuie să fie clară înainte să crească complexitatea.",
    image: "/images/process/design-soft-v8.jpg",
    imageClass: "object-[center_62%] scale-[1.16] -translate-y-[5%]",
  },
  {
    step: "03",
    title: "Implementare",
    text: "Construiesc frontend și servicii API cu tipuri, validare și structură menținabilă. Integrez AI doar unde reduce muncă reală.",
    image: "/images/process/engineering-soft-v8.jpg",
    imageClass: "object-[center_60%] scale-[1.14] -translate-y-[3%]",
  },
  {
    step: "04",
    title: "Testare și lansare",
    text: "Verific responsive, accesibilitate, formulare și deploy. Documentez ce rămâne de urmat.",
    image: "/images/process/qa-soft-v8.jpg",
    imageClass: "object-[center_46%] scale-[1.12] translate-y-[4%]",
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
          slideClassName="h-full lg:w-auto lg:min-w-0 lg:shrink lg:snap-none"
        >
          {phases.map((phase) => (
            <RevealItem
              key={phase.step}
              variant="scaleIn"
              className="h-full overflow-visible"
            >
            <article
              className="group relative flex h-full min-h-[400px] flex-col overflow-visible rounded-[22px] border border-white/15 shadow-[0_18px_44px_rgba(4,10,18,0.3)] transition hover:-translate-y-1 hover:border-[var(--accent)]/35 md:min-h-[440px] md:rounded-[24px]"
            >
              <div className="absolute inset-0 overflow-hidden rounded-[22px] md:rounded-[24px]">
                <Image
                  src={phase.image}
                  alt=""
                  fill
                  className={`object-cover transition duration-700 group-hover:scale-[1.16] ${phase.imageClass}`}
                  sizes="(max-width: 1024px) 82vw, (max-width: 1280px) 50vw, 25vw"
                  unoptimized
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.35) 28%, rgba(0,0,0,0.78) 52%, rgba(0,0,0,0.96) 72%, #000 100%)",
                  }}
                  aria-hidden
                />
              </div>

              <span
                className="pointer-events-none absolute -top-5 right-2 z-20 font-display text-[clamp(4.8rem,12vw,6.5rem)] font-semibold leading-none tracking-[-0.07em] text-white/[0.13] md:-top-6 md:right-3"
                aria-hidden
              >
                {phase.step}
              </span>

              <Stagger
                className="relative z-10 mt-auto flex min-h-[160px] flex-1 flex-col justify-end bg-gradient-to-t from-black via-black/90 to-transparent p-5 pt-24 sm:p-6 sm:pt-28"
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
                  className="mt-2 min-h-[4.5rem] text-sm leading-relaxed text-white/90"
                >
                  {phase.text}
                </RevealItem>
              </Stagger>
            </article>
            </RevealItem>
          ))}
        </SnapCarousel>
      </div>
    </section>
  );
}
