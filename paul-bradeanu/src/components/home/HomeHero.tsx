"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  ArrowDown,
  BadgeEuro,
  Handshake,
  LayoutGrid,
  Mail,
  MessageCircle,
  Palette,
  Search,
  type LucideIcon,
} from "lucide-react";
import { motion, useReducedMotion, type Transition } from "motion/react";
import { HeroArt } from "@/components/hero/HeroArt";
import { HeroLaptopSequence } from "@/components/hero/HeroLaptopSequence";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { siteConfig } from "@/lib/site";

function subscribeLg(onChange: () => void) {
  const mq = window.matchMedia("(min-width: 1024px)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/** Desktop-only — avoids mounting the laptop frame preloader on mobile. */
function useIsDesktopLaptop() {
  return useSyncExternalStore(
    subscribeLg,
    () => window.matchMedia("(min-width: 1024px)").matches,
    () => false,
  );
}

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12 2C6.48 2 2 6.58 2 12.26c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.48 0-.24-.01-.87-.01-1.71-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.55-1.14-4.55-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.31.1-2.73 0 0 .84-.27 2.75 1.05A9.3 9.3 0 0 1 12 7.5c.85 0 1.71.12 2.51.35 1.9-1.32 2.74-1.05 2.74-1.05.55 1.42.21 2.47.1 2.73.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.8-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .26.18.59.69.48A10.27 10.27 0 0 0 22 12.26C22 6.58 17.52 2 12 2z" />
    </svg>
  );
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M6.94 8.5H3.56V20h3.38V8.5zM5.25 7.1a1.96 1.96 0 1 0 0-3.92 1.96 1.96 0 0 0 0 3.92zM20.44 20h-3.37v-5.6c0-1.34-.02-3.06-1.86-3.06-1.87 0-2.15 1.45-2.15 2.96V20h-3.37V8.5h3.24v1.57h.05c.45-.85 1.55-1.75 3.19-1.75 3.41 0 4.04 2.25 4.04 5.17V20z" />
    </svg>
  );
}

const FEATURES: { label: string; icon: LucideIcon }[] = [
  { label: "Design personalizat", icon: Palette },
  { label: "Optimizare SEO", icon: Search },
  { label: "Prețuri transparente", icon: BadgeEuro },
  { label: "Colaborare directă", icon: Handshake },
];

export function HomeHero() {
  const reduceMotion = useReducedMotion();
  const pinRef = useRef<HTMLElement>(null);
  const showLaptop = useIsDesktopLaptop();
  const [play, setPlay] = useState(false);

  useEffect(() => {
    if (reduceMotion) return;
    // Double rAF: wait until after hydration paint, then run enter animations.
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setPlay(true));
    });
    return () => cancelAnimationFrame(id);
  }, [reduceMotion]);

  const item = (delay: number, y = 22) => {
    const transition: Transition = {
      duration: 0.6,
      delay,
      ease: [0.22, 1, 0.36, 1],
    };
    if (reduceMotion) return { initial: false as const };
    return {
      initial: { opacity: 0, y },
      animate: play ? { opacity: 1, y: 0 } : { opacity: 0, y },
      transition,
    };
  };

  const copy = (
    <div className="max-w-xl text-left xl:max-w-[36rem]">
      <motion.p className="eyebrow" {...item(0.08)}>
        WEB DEVELOPMENT · DESIGN · SOLUȚII DIGITALE
      </motion.p>

      <motion.h1
        className="font-display mt-2 text-[clamp(1.35rem,5.2vw+0.15rem,1.7rem)] font-semibold leading-[1.12] tracking-[-0.035em] text-[var(--text-primary)] md:mt-3 md:text-[clamp(1.95rem,4.2vw+0.4rem,3.35rem)] md:leading-[1.08] lg:mt-4"
        {...item(0.18, 16)}
      >
        Site-uri moderne pentru afaceri care vor să crească.
      </motion.h1>

      <motion.p
        className="mt-2.5 max-w-lg text-[12px] leading-relaxed text-[var(--text-secondary)] md:mt-4 md:text-base lg:mt-5 lg:text-lg"
        {...item(0.42)}
      >
        Dezvolt site-uri și aplicații web personalizate, optimizate pentru
        mobil, viteză și vizibilitate în Google. Colaborezi direct cu
        dezvoltatorul, la costuri adaptate afacerii tale.
      </motion.p>

      <motion.div
        className="mt-3 flex w-full flex-row gap-2 sm:gap-3 md:mt-5 lg:mt-6"
        {...item(0.58)}
      >
        <ButtonLink
          href="/#selected-work"
          icon={LayoutGrid}
          showArrow
          className="min-w-0 flex-1 justify-center sm:flex-none"
        >
          Descoperă portofoliul
        </ButtonLink>
        <ButtonLink
          href="/contact?intent=project"
          variant="secondary"
          icon={MessageCircle}
          className="min-w-0 flex-1 justify-center sm:flex-none"
        >
          Discută despre proiectul tău
        </ButtonLink>
      </motion.div>

      <ul className="mt-4 grid grid-cols-1 gap-x-6 gap-y-2.5 border-t border-[var(--line-on-dark)] pt-4 sm:grid-cols-2 md:mt-6 md:pt-5 lg:mt-7">
        {FEATURES.map(({ label, icon: Icon }, index) => (
          <motion.li
            key={label}
            className="flex items-center gap-2 text-[13px] text-[var(--text-secondary)] md:text-sm"
            {...item(0.72 + index * 0.1, 14)}
          >
            <Icon
              className="h-4 w-4 shrink-0 text-[var(--accent)]"
              strokeWidth={2}
              aria-hidden
            />
            <span>{label}</span>
          </motion.li>
        ))}
      </ul>

      <motion.div
        className="mt-3 flex items-center gap-1.5 text-[var(--text-secondary)] md:mt-5 md:gap-3 lg:mt-6"
        {...item(1.18)}
      >
        <a
          href={siteConfig.github}
          target="_blank"
          rel="noopener noreferrer"
          title="GitHub"
          className="rounded-full p-1.5 transition hover:text-[var(--text-primary)] md:p-2.5"
          aria-label="GitHub"
        >
          <GitHubIcon className="h-4 w-4 md:h-5 md:w-5" />
        </a>
        <a
          href={siteConfig.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          title="LinkedIn"
          className="rounded-full p-1.5 transition hover:text-[var(--text-primary)] md:p-2.5"
          aria-label="LinkedIn"
        >
          <LinkedInIcon className="h-4 w-4 md:h-5 md:w-5" />
        </a>
        <a
          href={`mailto:${siteConfig.email}`}
          title="Email"
          className="rounded-full p-1.5 transition hover:text-[var(--text-primary)] md:p-2.5"
          aria-label="Email"
        >
          <Mail className="h-4 w-4 md:h-5 md:w-5" />
        </a>
      </motion.div>
    </div>
  );

  const scrollHint = (
    <motion.div
      className="home-hero-scroll relative z-10 hidden shrink-0 justify-center pb-6 pt-4 md:flex lg:pb-8 lg:pt-4"
      {...item(1.28, 16)}
    >
      <Link
        href="#selected-work"
        className="group inline-flex flex-col items-center gap-2 text-[var(--text-muted)] transition hover:text-[var(--text-secondary)]"
      >
        <span className="relative flex h-8 w-[16px] items-start justify-center rounded-full border border-[var(--accent)]/40 pt-1.5">
          <motion.span
            className="block h-1.5 w-px rounded-full bg-[var(--accent-hover)]"
            animate={
              reduceMotion ? undefined : { y: [0, 8, 0], opacity: [1, 0.35, 1] }
            }
            transition={{ duration: 1.9, repeat: Infinity, ease: "easeInOut" }}
          />
        </span>
        <span className="font-nav inline-flex items-center gap-1.5 text-[15px] tracking-[0.18em] text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] sm:text-xs">
          Proiecte
          <ArrowDown className="h-3 w-3 opacity-65" strokeWidth={1.4} />
        </span>
      </Link>
    </motion.div>
  );

  return (
    <section
      ref={pinRef}
      className="home-hero relative lg:h-[calc(100svh-var(--header-h)+155vh)]"
    >
      <div className="relative flex flex-col overflow-x-clip pt-2 md:min-h-[calc(100svh-var(--header-h))] md:pt-6 lg:sticky lg:top-[var(--header-h)] lg:h-[calc(100svh-var(--header-h))] lg:overflow-hidden lg:pt-8">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(900px_480px_at_78%_-8%,rgba(37,140,255,0.04),transparent_58%),radial-gradient(640px_380px_at_8%_30%,rgba(15,79,154,0.03),transparent_55%)]"
          aria-hidden
        />
        <HeroArt />

        <div className="container-shell relative z-10 flex min-h-0 flex-1 items-center py-4 pb-5 md:py-6 lg:grid lg:grid-cols-[minmax(0,0.85fr)_minmax(380px,1.2fr)] lg:items-center lg:gap-2 lg:py-4 xl:gap-4">
          {copy}
          <div className="relative -mr-4 hidden h-full min-h-0 items-center justify-center lg:flex xl:-mr-8">
            {showLaptop ? (
              <motion.div
                className="w-full"
                initial={reduceMotion ? false : { opacity: 0, x: 32, scale: 0.97 }}
                animate={
                  play
                    ? { opacity: 1, x: 0, scale: 1 }
                    : { opacity: 0, x: 32, scale: 0.97 }
                }
                transition={{
                  duration: 0.8,
                  delay: 0.28,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <HeroLaptopSequence pinRef={pinRef} className="w-full" />
              </motion.div>
            ) : null}
          </div>
        </div>

        {scrollHint}
      </div>
    </section>
  );
}
