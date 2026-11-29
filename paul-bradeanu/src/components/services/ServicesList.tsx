"use client";

import Image from "next/image";
import {
  Boxes,
  Database,
  Filter,
  LayoutTemplate,
  MessageCircle,
  Palette,
  Search,
  Shield,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { services } from "@/data/services";
import { RevealItem } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ServiceTitleHand } from "@/components/services/ServiceTitleHand";
import { SnapCarousel } from "@/components/ui/SnapCarousel";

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
};

export function ServicesList() {
  return (
    <SnapCarousel
      ariaLabel="Lista de servicii"
      trackClassName="max-lg:-mx-3 max-lg:px-3 lg:flex-col lg:gap-7 lg:overflow-visible lg:snap-none lg:pb-0"
      slideClassName="max-lg:w-[min(calc(100vw-2.5rem),400px)] lg:w-full lg:shrink lg:snap-none"
    >
      {services.map((service, index) => {
        const textOnRight = index % 2 === 1;
        const gradient = textOnRight
          ? "linear-gradient(270deg, rgba(4,10,18,0.96) 0%, rgba(4,10,18,0.88) 38%, rgba(4,10,18,0.55) 58%, rgba(4,10,18,0.12) 78%)"
          : "linear-gradient(90deg, rgba(4,10,18,0.96) 0%, rgba(4,10,18,0.88) 38%, rgba(4,10,18,0.55) 58%, rgba(4,10,18,0.12) 78%)";
        const mobileGradient =
          "linear-gradient(180deg, rgba(4,10,18,0.25) 0%, rgba(4,10,18,0.65) 42%, rgba(4,10,18,0.92) 72%, rgba(4,10,18,0.97) 100%)";

        return (
          <article
            key={service.id}
            id={service.id}
            className="group relative min-h-[520px] scroll-mt-24 overflow-hidden rounded-[22px] border border-white/12 bg-[var(--bg-ink)] md:min-h-[500px] md:rounded-[28px] lg:min-h-[480px]"
          >
            <div className="pointer-events-none absolute inset-0">
              <Image
                src={service.image}
                alt=""
                fill
                className={`object-cover transition duration-700 group-hover:scale-[1.02] ${
                  textOnRight
                    ? "object-[30%_30%] lg:object-left"
                    : "object-[70%_30%] lg:object-right"
                }`}
                sizes="(max-width: 1024px) 92vw, 55vw"
                unoptimized
              />
            </div>
            <div
              className="absolute inset-0 lg:hidden"
              style={{ background: mobileGradient }}
              aria-hidden
            />
            <div
              className="absolute inset-0 hidden lg:block"
              style={{ background: gradient }}
              aria-hidden
            />

            <div
              className={`relative z-10 flex h-full min-h-[520px] flex-col justify-end p-5 sm:p-6 md:min-h-[500px] md:p-8 lg:min-h-[480px] lg:justify-center ${
                textOnRight ? "lg:ml-auto lg:items-end lg:text-right" : "lg:mr-auto"
              } lg:w-[min(100%,48%)]`}
            >
              <span
                className="mb-3 font-semibold text-[11px] tracking-[0.18em]"
                style={{ color: service.accent }}
              >
                {String(index + 1).padStart(2, "0")}
              </span>

              <RevealItem
                as="h2"
                delay={0.06}
                className="text-xl font-semibold tracking-tight text-white md:text-2xl lg:text-[1.75rem]"
              >
                <ServiceTitleHand
                  before={service.titleBefore}
                  handWord={service.handWord}
                  delay={100}
                />
              </RevealItem>
              <RevealItem
                as="p"
                delay={0.12}
                className={`mt-2 text-sm text-white/75 md:mt-3 md:text-base ${
                  textOnRight ? "lg:ml-auto" : ""
                } max-w-xl`}
              >
                {service.summary}
              </RevealItem>

              <ul
                className={`mt-5 grid gap-3 sm:mt-6 sm:grid-cols-2 sm:gap-4 ${
                  textOnRight ? "lg:[&>li]:flex-row-reverse lg:[&>li]:text-right" : ""
                }`}
              >
                {service.deliverables.slice(0, 4).map((item, i) => {
                  const Icon = iconMap[item.icon] ?? Sparkles;
                  return (
                    <RevealItem
                      key={item.title}
                      as="li"
                      variant="fadeLeft"
                      delay={0.14 + i * 0.07}
                      className="flex items-start gap-2.5"
                    >
                      <Icon
                        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-hover)]"
                        aria-hidden
                      />
                      <div>
                        <p className="text-[13px] font-semibold text-white sm:text-sm">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-[12px] leading-snug text-white/65 sm:text-sm">
                          {item.subtitle}
                        </p>
                      </div>
                    </RevealItem>
                  );
                })}
              </ul>

              <RevealItem
                delay={0.42}
                className={`mt-5 pt-1 sm:mt-6 sm:flex ${
                  textOnRight ? "sm:justify-end" : ""
                }`}
              >
                <ButtonLink
                  href="/contact?intent=project"
                  icon={MessageCircle}
                  className="w-full justify-center sm:w-auto"
                  showArrow
                >
                  Discută proiectul
                </ButtonLink>
              </RevealItem>
            </div>
          </article>
        );
      })}
    </SnapCarousel>
  );
}
