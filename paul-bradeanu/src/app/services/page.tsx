import Image from "next/image";
import {
  ArrowUpRight,
  LayoutGrid,
  MessageCircle,
  Wrench,
} from "lucide-react";
import { serviceWorkflow } from "@/data/services";
import { ServicesList } from "@/components/services/ServicesList";
import { RevealItem, Stagger } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { SnapCarousel } from "@/components/ui/SnapCarousel";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Servicii",
  path: "/services",
  description:
    "Servicii pentru site-uri premium, platforme web, e-commerce, UI motion și integrări API / AI.",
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
            className="mt-3 max-w-3xl text-[clamp(1.85rem,7vw,3.6rem)] font-semibold tracking-tight text-[var(--ink-on-dark)] md:mt-4"
          >
            Colaborări clare, de la brief la lansare.
          </RevealItem>
          <RevealItem
            as="p"
            className="mt-4 max-w-2xl text-base text-[var(--muted-on-dark)] md:mt-5 md:text-lg"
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

        <article
          id="custom"
          className="group relative mt-8 min-h-[320px] scroll-mt-24 overflow-hidden rounded-[22px] border border-white/12 md:mt-10 md:min-h-[300px] md:rounded-[28px]"
        >
          <Image
            src="/images/services/custom-soft.jpg"
            alt=""
            fill
            className="object-cover object-center transition duration-700 group-hover:scale-[1.03]"
            sizes="(max-width: 1024px) 100vw, 1100px"
            unoptimized
          />
          <div
            className="absolute inset-0 lg:hidden"
            style={{
              background:
                "linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0.9) 48%, rgba(0,0,0,0.92) 100%)",
            }}
            aria-hidden
          />
          <div
            className="absolute inset-0 hidden lg:block"
            style={{
              background:
                "linear-gradient(90deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.9) 42%, rgba(0,0,0,0) 72%)",
            }}
            aria-hidden
          />
          <div className="relative z-10 flex min-h-[320px] flex-col justify-end p-5 sm:p-6 md:min-h-[300px] md:p-8 lg:w-[min(100%,58%)] lg:justify-center">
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
            <RevealItem
              as="p"
              variant="fadeLeft"
              delay={0.16}
              className="mt-1 font-hand hand-accent text-[var(--accent-hover)]"
            >
              Hai să discutăm
            </RevealItem>
            <RevealItem as="p" delay={0.22} className="mt-4 max-w-xl text-white/75">
              Putem crea orice tip de produs digital: de la un tool intern la o
              experiență web complet personalizată, pe măsura ideii tale.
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
              className="max-w-xl text-[15px] text-[var(--muted-on-dark)] md:text-base sm:basis-full"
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
            {serviceWorkflow.map((step, index) => (
              <article
                key={step.step}
                className="group relative flex min-h-[280px] h-full flex-col overflow-hidden rounded-[20px] border border-white/12"
              >
                <Image
                  src={step.image}
                  alt=""
                  fill
                  className="object-cover transition duration-700 group-hover:scale-[1.04]"
                  sizes="(max-width: 1024px) 82vw, (max-width: 1280px) 50vw, 25vw"
                  unoptimized
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.5) 28%, rgba(0,0,0,0.9) 68%, rgba(0,0,0,0.92) 100%)",
                  }}
                  aria-hidden
                />
                <span className="absolute left-4 top-4 z-10 font-semibold text-xs tracking-[0.14em] text-[var(--accent-hover)]">
                  {step.step}
                </span>
                <div className="relative z-10 mt-auto flex flex-1 flex-col justify-end p-4 sm:p-5">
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
                  <RevealItem
                    delay={0.18}
                    className="mt-auto pt-4 font-semibold text-[10px] tracking-[0.16em] text-[var(--accent)]/70"
                  >
                    {index < serviceWorkflow.length - 1
                      ? "URMĂTORUL PAS →"
                      : "GATA DE LANSARE"}
                  </RevealItem>
                </div>
              </article>
            ))}
          </SnapCarousel>
        </div>
      </div>
    </div>
  );
}
