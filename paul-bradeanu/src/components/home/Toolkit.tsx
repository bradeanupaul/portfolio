"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Bot,
  Database,
  LayoutTemplate,
  Server,
  type LucideIcon,
} from "lucide-react";
import { skillGroups } from "@/data/experience";
import { Reveal, RevealItem, Stagger } from "@/components/motion/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TechBadge } from "@/components/ui/TechBadge";
import { BoldKeywords } from "@/components/ui/BoldKeywords";
import { SnapCarousel } from "@/components/ui/SnapCarousel";
import { cn } from "@/lib/utils";

const groupIcons: Record<(typeof skillGroups)[number]["id"], LucideIcon> = {
  frontend: LayoutTemplate,
  backend: Server,
  data: Database,
  ai: Bot,
};

/** Crop focus per art — frontend needs the subject much lower in frame. */
const groupImagePos: Record<(typeof skillGroups)[number]["id"], string> = {
  frontend: "object-[center_82%]",
  backend: "object-center",
  data: "object-center",
  ai: "object-[center_40%]",
};

const toolkitKeywords = [
  "React",
  "Next.js",
  "TypeScript",
  "NestJS",
  "Spring Boot",
  "Python",
  "Prisma",
  "PostgreSQL",
  "Docker",
  "PM2",
  "Vercel",
  "Gemini",
  "OpenAI",
  "Stripe",
  "LLM",
  "REST",
  "API",
  "motion",
  "accesibilitatea",
  "interfețe",
  "Backendul",
  "tenant",
];

export function Toolkit() {
  const [active, setActive] = useState<(typeof skillGroups)[number]["id"]>(
    skillGroups[0].id,
  );
  const reduceMotion = useReducedMotion();
  const current = skillGroups.find((group) => group.id === active) ?? skillGroups[0];
  const ActiveIcon = groupIcons[current.id];

  return (
    <section id="toolkit" className="section-y-lg scroll-mt-24 border-y border-[var(--line-on-dark)] bg-[var(--bg-deep)]">
      <div className="container-shell">
        <SectionHeading
          eyebrow="Toolkit"
          title="Tehnologii pe care le folosesc în practică"
          description="Grupate pe rol, cu context din proiecte reale."
        />

        {/* Mobile */}
        <div className="mt-8 lg:hidden">
          <SnapCarousel
            ariaLabel="Toolkit"
            trackClassName="-mx-3 px-3 sm:-mx-4 sm:px-4"
            slideClassName="w-[min(78vw,300px)]"
            dotsHideFrom="lg"
          >
            {skillGroups.map((group) => {
              const Icon = groupIcons[group.id];
              return (
                <Reveal
                  key={group.id}
                  as="article"
                  variant="scaleIn"
                  className="relative flex h-full min-h-[300px] flex-col overflow-hidden rounded-[20px] border border-white/15 bg-black"
                >
                  <div className="relative h-[140px] w-full shrink-0 overflow-hidden">
                    <Image
                      src={group.image}
                      alt=""
                      fill
                      className={cn("object-cover", groupImagePos[group.id])}
                      sizes="300px"
                      unoptimized
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(180deg, transparent 15%, rgba(0,0,0,0.45) 55%, #000 100%)",
                      }}
                      aria-hidden
                    />
                  </div>
                  <div className="relative z-10 flex flex-1 flex-col p-4">
                    <Stagger
                      className="mt-auto flex flex-col"
                      stagger={0.05}
                      delay={0.04}
                      wrap={false}
                    >
                      <RevealItem className="flex items-center gap-2">
                        <Icon
                          className="h-3.5 w-3.5 text-[var(--accent-hover)]"
                          aria-hidden
                        />
                        <h3 className="text-[15px] font-semibold text-white">
                          {group.label}
                        </h3>
                      </RevealItem>
                      <RevealItem
                        as="p"
                        className="mt-1.5 text-[12px] leading-relaxed text-white/75"
                      >
                        <BoldKeywords
                          text={group.context}
                          keywords={toolkitKeywords}
                        />
                      </RevealItem>
                      <RevealItem className="mt-2.5">
                        <Stagger
                          className="flex flex-wrap gap-1"
                          stagger={0.035}
                          delay={0}
                          itemVariant="pop"
                        >
                          {group.items.slice(0, 5).map((item) => (
                            <TechBadge
                              key={item}
                              name={item}
                              className="border-white/15 bg-white/[0.04] !px-2 !py-1 !text-[10px]"
                            />
                          ))}
                        </Stagger>
                      </RevealItem>
                    </Stagger>
                  </div>
                </Reveal>
              );
            })}
          </SnapCarousel>
        </div>

        {/* Desktop: text ~65% + rectangle art ~35% flush */}
        <div className="mt-10 hidden lg:block">
          <div role="tablist" aria-label="Categorii tehnice">
            <Stagger
              className="flex flex-wrap gap-2.5"
              stagger={0.045}
              itemVariant="pop"
            >
              {skillGroups.map((group) => {
                const selected = group.id === active;
                const Icon = groupIcons[group.id];
                return (
                  <button
                    key={group.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm transition",
                      selected
                        ? "border-transparent bg-[var(--accent)] text-white shadow-[0_10px_28px_rgba(37,140,255,0.28)]"
                        : "border-white/15 bg-white/[0.04] text-[var(--text-secondary)] backdrop-blur-md hover:border-[var(--accent)]/40 hover:text-[var(--text-primary)]",
                    )}
                    onClick={() => setActive(group.id)}
                  >
                    <Icon className="h-4 w-4" aria-hidden />
                    {group.label}
                  </button>
                );
              })}
            </Stagger>
          </div>

          <Reveal
            variant="scaleIn"
            delay={0.08}
            className="relative mt-6 min-h-[340px] overflow-hidden rounded-[24px] border border-white/15 bg-black"
          >
            {/* Art = exact card height (inset-y-0), never taller */}
            <div className="pointer-events-none absolute inset-y-0 right-0 w-[min(38%,420px)] overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${current.id}-art`}
                  className="absolute inset-0"
                  initial={reduceMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reduceMotion ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.28 }}
                >
                  <Image
                    src={current.image}
                    alt=""
                    fill
                    className={cn("object-cover", groupImagePos[current.id])}
                    sizes="420px"
                    unoptimized
                  />
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(90deg, #000 0%, rgba(0,0,0,0.8) 16%, rgba(0,0,0,0.28) 46%, transparent 70%)",
                    }}
                    aria-hidden
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="relative z-10 flex min-h-[340px] w-full max-w-[62%] flex-col justify-center px-8 py-8 pr-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.28 }}
                  role="tabpanel"
                >
                  <div className="flex items-center gap-3">
                    <ActiveIcon
                      className="h-5 w-5 text-[var(--accent-hover)]"
                      aria-hidden
                    />
                    <h3 className="text-xl font-semibold text-white">
                      {current.label}
                    </h3>
                  </div>
                  <p className="mt-3 max-w-xl text-white/80">
                    <BoldKeywords text={current.context} keywords={toolkitKeywords} />
                  </p>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/65">
                    <BoldKeywords text={current.detail} keywords={toolkitKeywords} />
                  </p>
                  <Stagger
                    className="mt-5 flex flex-wrap gap-2"
                    stagger={0.03}
                    delay={0.05}
                    itemVariant="pop"
                  >
                    {current.items.map((item) => (
                      <TechBadge
                        key={item}
                        name={item}
                        className="border-white/15 bg-white/[0.04]"
                      />
                    ))}
                  </Stagger>
                </motion.div>
              </AnimatePresence>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
