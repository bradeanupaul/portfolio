import Image from "next/image";
import {
  ArrowUpRight,
  LayoutGrid,
  MessageCircle,
  Wrench,
} from "lucide-react";
import { serviceWorkflow } from "@/data/services";
import { ServicesList } from "@/components/services/ServicesList";
import { Reveal, RevealItem, Stagger } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { SnapCarousel } from "@/components/ui/SnapCarousel";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Servicii",
  path: "/services",
  description:
    "Servicii pentru site-uri, platforme web, e-commerce, animații UI și integrări API / AI.",
});

export default function ServicesPage() {
  return (
    <div className="relative pb-10 pt-5 md:pb-14 md:pt-8 lg:pb-16 lg:pt-10">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[380px] bg-[radial-gradient(720px_300px_at_12%_0%,rgba(37,140,255,0.04),transparent_60%),radial-gradient(520px_240px_at_90%_8%,rgba(15,79,154,0.03),transparent_55%)]"
        aria-hidden
      />

      <div className="container-shell relative">
        <Stagger stagger={0.06} delay={0.02} wrap={false}>
          <RevealItem as="p" variant="fadeLeft" className="eyebrow">
            Servicii
          </RevealItem>
          <RevealItem
            as="h1"
            className="mt-2 max-w-3xl text-[clamp(1.4rem,5.5vw,1.85rem)] font-semibold tracking-tight text-[var(--ink-on-dark)] md:mt-4 md:text-[clamp(1.85rem,7vw,3.6rem)]"
          >
            Colaborări clare, de la brief la lansare.
          </RevealItem>
          <RevealItem
            as="p"
            className="mt-3 max-w-2xl text-[13.5px] text-[var(--muted-on-dark)] md:mt-5 md:text-base lg:text-lg"
          >
            Pentru clienți și proiecte PFA. Fără prețuri inventate, fără
            garanții de ranking și fără testimoniale fabricate. Doar ce pot
            livra cu standardele din portofoliu.
          </RevealItem>
          <RevealItem className="mt-6 flex w-full flex-col gap-2 sm:mt-7 sm:flex-row sm:gap-3">
            <ButtonLink
              href="/contact?intent=project"
              icon={MessageCircle}
              showArrow
              className="min-w-0 w-full justify-center sm:w-auto sm:flex-none"
            >
              Hai să discutăm
            </ButtonLink>
            <ButtonLink
              href="/projects"
              variant="secondary"
              icon={LayoutGrid}
              className="min-w-0 w-full justify-center sm:w-auto sm:flex-none"
            >
              Vezi proiectele
            </ButtonLink>
          </RevealItem>
        </Stagger>

        <div className="mt-6 md:mt-14">
          <ServicesList />
        </div>

        <RevealItem variant="scaleIn" className="mt-8 md:mt-10">
        <article
          id="custom"
          className="group relative min-h-[400px] scroll-mt-24 overflow-hidden rounded-[22px] border border-white/12 bg-black md:min-h-[380px] md:rounded-[28px]"
        >
          <div className="pointer-events-none absolute inset-y-0 right-0 w-[min(100%,420px)] max-lg:inset-x-0 max-lg:bottom-auto max-lg:h-[46%] max-lg:w-full">
            <Image
              src="/images/services/custom-soft-v8.jpg"
              alt=""
              fill
              className="object-cover object-center transition duration-700 group-hover:scale-[1.03]"
              sizes="(max-width: 1024px) 100vw, 420px"
              unoptimized
            />
            <div
              className="absolute inset-0 max-lg:hidden"
              style={{
                background:
                  "linear-gradient(90deg, #000 0%, rgba(0,0,0,0.72) 22%, rgba(0,0,0,0.2) 55%, transparent 78%)",
              }}
              aria-hidden
            />
            <div
              className="absolute inset-0 lg:hidden"
              style={{
                background:
                  "linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.45) 45%, #000 100%)",
              }}
              aria-hidden
            />
          </div>
          <div className="relative z-10 flex min-h-[400px] flex-col justify-end p-5 sm:p-6 md:min-h-[380px] md:p-8 lg:w-[min(100%,52%)] lg:justify-center">
            <RevealItem as="p" variant="fadeLeft" delay={0.04} className="eyebrow text-white/70">
              Proiect custom
            </RevealItem>
            <RevealItem
              as="h2"
              delay={0.1}
              className="mt-2 text-xl font-semibold tracking-tight text-white md:text-2xl"
            >
              Ai altceva în minte?
            </RevealItem>
            <RevealItem as="p" delay={0.16} className="mt-4 max-w-xl text-white/75">
              Putem construi și altceva: un tool intern, o platformă sau un site
              cu fluxuri specifice proiectului.
            </RevealItem>
            <RevealItem delay={0.28} className="mt-6">
              <ButtonLink
                href="/contact?intent=project"
                icon={MessageCircle}
                showArrow
              >
                Hai să discutăm
              </ButtonLink>
            </RevealItem>
          </div>
        </article>
        </RevealItem>

        <div id="process" className="mt-14 scroll-mt-24 md:mt-20">
          <Stagger
            className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between"
            stagger={0.06}
            wrap={false}
          >
            <RevealItem as="p" variant="fadeLeft" className="eyebrow w-full">
              Proces
            </RevealItem>
            <RevealItem
              as="h2"
              className="section-title text-[var(--ink-on-dark)] sm:flex-1"
            >
              Cum lucrăm
            </RevealItem>
            <RevealItem
              as="p"
              className="max-w-xl text-[13.5px] text-[var(--muted-on-dark)] md:text-base sm:basis-full"
            >
              Patru etape vizibile, cu feedback scurt și livrabile clare la
              fiecare pas.
            </RevealItem>
            <RevealItem className="sm:ml-auto">
              <ButtonLink
                href="/contact?intent=project"
                icon={Wrench}
                showArrow
                className="w-full justify-center sm:w-auto"
              >
                Începe un proiect
              </ButtonLink>
            </RevealItem>
          </Stagger>

          <SnapCarousel
            className="mt-8 md:mt-10"
            ariaLabel="Pași proces"
            trackClassName="max-lg:-mx-3 max-lg:px-3 lg:grid lg:grid-cols-2 lg:gap-5 lg:overflow-visible lg:snap-none lg:pb-0 xl:grid-cols-4"
            slideClassName="h-full max-lg:w-[min(calc(100vw-2.5rem),300px)] lg:w-auto lg:min-w-0 lg:shrink lg:snap-none"
          >
            {serviceWorkflow.map((step) => (
              <Reveal
                key={step.step}
                as="article"
                variant="scaleIn"
                className="group relative flex min-h-[360px] h-full flex-col overflow-visible rounded-[20px] border border-white/12 md:min-h-[400px]"
              >
                <div className="absolute inset-0 overflow-hidden rounded-[20px] bg-[var(--bg-ink)]">
                  <Image
                    src={step.image}
                    alt=""
                    fill
                    className={`object-cover transition duration-700 group-hover:scale-[1.16] ${step.imageClass}`}
                    sizes="(max-width: 1024px) 82vw, (max-width: 1280px) 50vw, 25vw"
                    unoptimized
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                    background:
                      "linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.12) 30%, rgba(0,0,0,0.55) 55%, rgba(0,0,0,0.92) 78%, #000 100%)",
                    }}
                    aria-hidden
                  />
                </div>
                <span
                  className="pointer-events-none absolute -top-4 right-2 z-20 font-display text-[clamp(4rem,10vw,5.5rem)] font-semibold leading-none tracking-[-0.07em] text-white/[0.13]"
                  aria-hidden
                >
                  {step.step}
                </span>
                <div className="relative z-10 mt-auto flex flex-1 flex-col justify-end p-5 pt-16 sm:p-6 sm:pt-20">
                  <RevealItem
                    delay={0.06}
                    className="flex items-start justify-between gap-3"
                  >
                    <h3 className="text-base font-semibold text-white sm:text-lg">
                      {step.title}
                    </h3>
                    <ArrowUpRight
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)] opacity-0 transition group-hover:opacity-100"
                      aria-hidden
                    />
                  </RevealItem>
                  <RevealItem
                    as="p"
                    delay={0.12}
                    className="mt-2 text-sm leading-relaxed text-white/75"
                  >
                    {step.text}
                  </RevealItem>
                </div>
              </Reveal>
            ))}
          </SnapCarousel>
        </div>
      </div>
    </div>
  );
}
