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
import { cn } from "@/lib/utils";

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
      slideClassName="lg:w-full lg:shrink lg:snap-none"
    >
      {services.map((service, index) => {
        const artOnRight = index % 2 === 0;

        return (
          <RevealItem key={service.id} variant="scaleIn" className="h-full">
          <article
            id={service.id}
            className="group relative h-full min-h-[520px] scroll-mt-24 overflow-hidden rounded-[22px] border border-white/12 bg-black md:min-h-[480px] md:rounded-[28px] lg:min-h-[420px]"
          >
            {/* Art zone — full panel + soft mask into text */}
            <div
              className={cn(
                "pointer-events-none absolute inset-y-0 w-[min(100%,48%)] max-lg:inset-x-0 max-lg:bottom-auto max-lg:h-[58%] max-lg:w-full",
                artOnRight ? "right-0" : "left-0",
                "max-lg:[mask-image:linear-gradient(180deg,#000_0%,#000_62%,transparent_100%)] max-lg:[-webkit-mask-image:linear-gradient(180deg,#000_0%,#000_62%,transparent_100%)]",
                artOnRight
                  ? "lg:[mask-image:linear-gradient(90deg,transparent_0%,#000_22%,#000_100%)] lg:[-webkit-mask-image:linear-gradient(90deg,transparent_0%,#000_22%,#000_100%)]"
                  : "lg:[mask-image:linear-gradient(270deg,transparent_0%,#000_22%,#000_100%)] lg:[-webkit-mask-image:linear-gradient(270deg,transparent_0%,#000_22%,#000_100%)]",
              )}
            >
              <Image
                src={service.image}
                alt=""
                fill
                className="object-cover object-center transition duration-700 group-hover:scale-[1.03]"
                sizes="(max-width: 1024px) 92vw, 48vw"
                unoptimized
              />
            </div>
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[88%] bg-gradient-to-t from-black from-30% via-black via-58% to-black/20 lg:hidden"
              aria-hidden
            />

            <div
              className={cn(
                "relative z-10 flex h-full min-h-[520px] flex-col justify-end p-5 pt-[min(42%,12rem)] sm:p-6 sm:pt-[min(42%,13.5rem)] md:min-h-[480px] md:p-8 md:pt-[min(40%,14.5rem)] lg:min-h-[420px] lg:w-[min(100%,52%)] lg:justify-center lg:pt-8",
                artOnRight ? "lg:mr-auto" : "lg:ml-auto lg:items-end",
              )}
            >
              <span
                className={cn(
                  "mb-3 font-semibold text-[15px] tracking-[0.18em]",
                  !artOnRight && "lg:text-right",
                )}
                style={{ color: service.accent }}
              >
                {String(index + 1).padStart(2, "0")}
              </span>

              <RevealItem
                as="h2"
                delay={0.06}
                className={cn(
                  "w-full text-xl font-semibold tracking-tight text-white md:text-2xl lg:text-[1.75rem]",
                  !artOnRight && "lg:flex lg:justify-end",
                )}
              >
                <ServiceTitleHand
                  before={service.titleBefore}
                  handWord={service.handWord}
                  delay={100}
                  align={artOnRight ? "start" : "end"}
                />
              </RevealItem>
              <RevealItem
                as="p"
                delay={0.12}
                className={cn(
                  "mt-2 max-w-xl text-left text-sm text-white/75 md:mt-3 md:text-base",
                  !artOnRight && "lg:ml-auto lg:text-right",
                )}
              >
                {service.summary}
              </RevealItem>

              <ul
                className={cn(
                  "mt-5 grid w-full gap-3 text-left sm:mt-6 sm:grid-cols-2 sm:gap-4",
                  !artOnRight && "lg:[&>li]:flex-row-reverse lg:[&>li]:text-right",
                )}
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
                        <p className="text-[15px] font-semibold text-white sm:text-sm">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-[14px] leading-snug text-white/65 sm:text-sm">
                          {item.subtitle}
                        </p>
                      </div>
                    </RevealItem>
                  );
                })}
              </ul>

              <RevealItem
                delay={0.42}
                className={cn(
                  "mt-5 pt-1 sm:mt-6 sm:flex",
                  !artOnRight && "lg:justify-end",
                )}
              >
                <ButtonLink
                  href="/contact?intent=project"
                  icon={MessageCircle}
                  className="w-full justify-center sm:w-auto"
                  showArrow
                >
                  Contact
                </ButtonLink>
              </RevealItem>
            </div>
          </article>
          </RevealItem>
        );
      })}
    </SnapCarousel>
  );
}
