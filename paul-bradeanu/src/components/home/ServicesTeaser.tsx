import Image from "next/image";
import {
  Globe2,
  Layers3,
  MessageCircle,
  ShoppingBag,
  type LucideIcon,
  Boxes,
  Database,
  Filter,
  LayoutTemplate,
  Palette,
  Search,
  Shield,
  ShoppingCart,
  Sparkles,
} from "lucide-react";
import { services } from "@/data/services";
import { Reveal, RevealItem } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { BoldKeywords } from "@/components/ui/BoldKeywords";
import { SnapCarousel } from "@/components/ui/SnapCarousel";

const cardIcons: LucideIcon[] = [Globe2, Layers3, ShoppingBag, MessageCircle];

const iconMap: Record<string, LucideIcon> = {
  palette: Palette,
  layout: LayoutTemplate,
  sparkles: Sparkles,
  search: Search,
  layers: Boxes,
  database: Database,
  shield: Shield,
  boxes: Boxes,
  filter: Filter,
  cart: ShoppingCart,
  bag: ShoppingBag,
  idea: Sparkles,
  talk: MessageCircle,
  custom: LayoutTemplate,
};

const serviceKeywords = [
  "brandul",
  "autentificare",
  "business",
  "catalog",
  "checkout",
  "coș",
  "wishlist",
  "platformă",
  "proiectului",
];

const teaserImages: Record<string, string> = {
  presentation: "/images/services/svc-presentation-v14.jpg",
  platforms: "/images/services/svc-platforms-v14.jpg",
  ecommerce: "/images/services/svc-ecommerce-v14.jpg",
  custom: "/images/services/svc-custom-v14.jpg",
};

const customCard = {
  id: "custom",
  title: "Ai altceva în minte?",
  summary:
    "Putem construi și altceva: un tool intern, o platformă sau un site cu fluxuri specifice proiectului.",
  deliverables: [
    {
      title: "Brief liber",
      subtitle: "Pornim de la obiectivul tău, fără un șablon fix.",
      icon: "idea",
    },
    {
      title: "Soluție pe măsură",
      subtitle: "Alegem stack-ul și fluxurile potrivite obiectivului.",
      icon: "custom",
    },
    {
      title: "Discuție rapidă",
      subtitle: "Îți spun clar ce e realist și cum putem începe.",
      icon: "talk",
    },
  ],
} as const;

export function ServicesTeaser() {
  const highlights = [...services.slice(0, 3), customCard];

  return (
    <section
      id="services"
      className="section-y-lg relative scroll-mt-24 overflow-hidden border-y border-[var(--line-on-dark)] bg-[var(--bg-ink)]"
    >
      <div className="container-shell relative">
        <SectionHeading
          eyebrow="Servicii"
          title="Ce pot livra pentru un proiect"
          description="Site-uri, platforme și magazine online, la același standard ca proiectele din portofoliu."
        />

        <SnapCarousel
          className="mt-8 md:mt-10"
          ariaLabel="Servicii"
          trackClassName="max-lg:-mx-3 max-lg:px-3 lg:grid lg:grid-cols-2 lg:items-stretch lg:gap-5 lg:overflow-visible lg:snap-none lg:pb-0 xl:grid-cols-4"
          slideClassName="h-full max-lg:w-[min(calc(100vw-2.5rem),340px)] lg:w-auto lg:min-w-0 lg:shrink lg:snap-none"
        >
          {highlights.map((service, index) => {
            const Icon = cardIcons[index] ?? Globe2;
            const isCustom = service.id === "custom";
            const title = isCustom
              ? service.title
              : `${(service as (typeof services)[number]).titleBefore} ${(service as (typeof services)[number]).handWord}`;
            const image =
              teaserImages[service.id] ??
              (service as { image?: string }).image ??
              teaserImages.presentation;

            return (
              <RevealItem key={service.id} variant="scaleIn" className="h-full">
              <article
                className="group relative flex h-full min-h-[520px] flex-col overflow-hidden rounded-[22px] border border-white/15 bg-black shadow-[0_18px_50px_rgba(4,10,18,0.32)] transition hover:-translate-y-1 hover:border-[var(--accent)]/35 md:min-h-[540px] md:rounded-[24px]"
              >
                <div className="relative h-[160px] w-full shrink-0 overflow-hidden sm:h-[180px]">
                  <Image
                    src={image}
                    alt=""
                    fill
                    className="object-cover object-center transition duration-700 group-hover:scale-[1.04]"
                    sizes="(max-width: 1024px) 80vw, 22vw"
                    unoptimized
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(180deg, transparent 40%, rgba(0,0,0,0.45) 72%, #000 100%)",
                    }}
                    aria-hidden
                  />
                </div>

                <div className="relative z-10 flex min-h-0 flex-1 flex-col px-4 pb-4 pt-3 md:px-5 md:pb-5 md:pt-3.5">
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[linear-gradient(145deg,#1476ef_0%,#258cff_55%,#3ea0ff_100%)] text-white shadow-[0_10px_24px_rgba(37,140,255,0.35)]">
                    <Icon className="h-4 w-4" strokeWidth={2.1} aria-hidden />
                  </div>
                  <h3 className="mt-2.5 text-base font-semibold leading-snug text-white md:text-lg">
                    {title}
                  </h3>
                  <p className="mt-1.5 line-clamp-3 text-sm leading-snug text-white/80">
                    <BoldKeywords
                      tone="dark"
                      text={service.summary}
                      keywords={serviceKeywords}
                    />
                  </p>
                  <ul className="mt-3 space-y-2 text-sm text-white/75">
                    {service.deliverables.slice(0, 3).map((item) => {
                      const Bullet = iconMap[item.icon] ?? Sparkles;
                      return (
                        <li key={item.title} className="flex items-start gap-2">
                          <Bullet
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]"
                            aria-hidden
                          />
                          <span className="min-w-0">
                            <span className="font-semibold text-white">
                              {item.title}
                            </span>
                            <span className="mt-0.5 block line-clamp-2 text-[12px] leading-snug text-white/65">
                              {item.subtitle}
                            </span>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                  <div className="mt-auto shrink-0 pt-3">
                    <ButtonLink
                      href="/contact?intent=project"
                      icon={MessageCircle}
                      showArrow
                      className="w-full justify-center sm:w-auto"
                    >
                      {isCustom ? "Hai să discutăm" : "Discută proiectul"}
                    </ButtonLink>
                  </div>
                </div>
              </article>
              </RevealItem>
            );
          })}
        </SnapCarousel>

        <Reveal className="mt-5 md:mt-8" delay={0.08}>
          <ButtonLink
            href="/services"
            variant="ghost"
            icon={Layers3}
            showArrow
            className="w-full justify-center !px-0 sm:w-auto"
          >
            Toate serviciile
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}
