"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { BriefcaseBusiness, MessagesSquare, type LucideIcon } from "lucide-react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { experienceEntries } from "@/data/experience";
import { useMotionReady } from "@/components/motion/Reveal";
import { BoldKeywords } from "@/components/ui/BoldKeywords";
import { cn } from "@/lib/utils";

const experienceKeywords = [
  "Next.js",
  "React",
  "TypeScript",
  "NestJS",
  "PostgreSQL",
  "Supabase",
  "Python",
  "Google Gemini",
  "SaaS",
  "REST",
  "Stripe",
  "DACH",
  "full stack",
  "AI",
  "Editor",
  "tenant",
  "PDF",
  "Excel",
  "CSV",
  "VPS",
  "multi-step",
];

const roleIcons: Record<string, LucideIcon> = {
  "sr-solutions": BriefcaseBusiness,
  vodafone: MessagesSquare,
};

const COL_FR = {
  vodafone: 0.88,
  "sr-solutions": 1.42,
} as const;

/** Chronological anchors on the bar (month index from timeline start). */
const TIMELINE_START = { y: 2024, m: 1 }; // Ian 2024
const TIMELINE_END = { y: 2026, m: 12 }; // Dec 2026

const NODE_DATES: Record<string, { y: number; m: number; label: string }> = {
  vodafone: { y: 2024, m: 8, label: "Aug 2024" },
  "sr-solutions": { y: 2025, m: 2, label: "Feb 2025" },
};

const MONTH_RO = [
  "IAN",
  "FEB",
  "MAR",
  "APR",
  "MAI",
  "IUN",
  "IUL",
  "AUG",
  "SEP",
  "OCT",
  "NOI",
  "DEC",
] as const;

/** Candidate calendar ticks — filtered later so they never sit under icons. */
const CALENDAR_MARKS: { y: number; m: number }[] = [
  { y: 2024, m: 3 },
  { y: 2024, m: 6 },
  { y: 2024, m: 11 },
  { y: 2025, m: 5 },
  { y: 2025, m: 9 },
  { y: 2026, m: 1 },
  { y: 2026, m: 6 },
  { y: 2026, m: 10 },
];

/** Min distance on the 0–1 timeline so ticks/labels don't collide with nodes. */
const CLEAR_OF_NODE = 0.09;
const CLEAR_OF_TICK = 0.07;

type ExperienceRoadmapProps = {
  compact?: boolean;
  className?: string;
};

type RoadEntry = {
  id: string;
  company: string;
  role: string;
  location: string;
  period: string;
  current: boolean;
  summary: string;
  highlights: { title: string; subtitle: string }[];
  Icon: LucideIcon;
  fr: number;
  /** 0–1 position on the timeline bar */
  t: number;
};

function monthIndex(y: number, m: number) {
  return y * 12 + (m - 1);
}

function timelineT(y: number, m: number) {
  const a = monthIndex(TIMELINE_START.y, TIMELINE_START.m);
  const b = monthIndex(TIMELINE_END.y, TIMELINE_END.m);
  return Math.max(0, Math.min(1, (monthIndex(y, m) - a) / (b - a)));
}

/** Keep edge years/nodes inside the rail (avoid clipping). */
function railLeft(t: number) {
  return `${4 + t * 92}%`;
}

function wait(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function TypeLine({
  text,
  active,
  reduceMotion,
  className,
  speed = 8,
  onComplete,
}: {
  text: string;
  active: boolean;
  reduceMotion: boolean | null;
  className?: string;
  speed?: number;
  onComplete?: () => void;
}) {
  const [shown, setShown] = useState(reduceMotion ? text : "");
  const doneRef = useRef(false);

  useEffect(() => {
    doneRef.current = false;

    if (reduceMotion) {
      setShown(text);
      if (active && !doneRef.current) {
        doneRef.current = true;
        onComplete?.();
      }
      return;
    }
    if (!active) {
      setShown("");
      return;
    }

    setShown("");
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setShown(text.slice(0, i));
      if (i >= text.length) {
        window.clearInterval(id);
        if (!doneRef.current) {
          doneRef.current = true;
          onComplete?.();
        }
      }
    }, speed);

    return () => window.clearInterval(id);
  }, [text, active, reduceMotion, speed, onComplete]);

  return (
    <span className={cn("relative block", className)}>
      <span className="invisible whitespace-pre-wrap" aria-hidden>
        {text}
      </span>
      <span className="absolute inset-0 whitespace-pre-wrap" aria-hidden>
        <BoldKeywords text={shown} keywords={experienceKeywords} />
      </span>
      <span className="sr-only">{text}</span>
    </span>
  );
}

function buildEntries(compact: boolean): RoadEntry[] {
  return [...experienceEntries].reverse().map((entry) => {
    const highlights =
      compact && entry.id === "sr-solutions"
        ? entry.highlights.slice(0, 4)
        : [...entry.highlights];
    const date = NODE_DATES[entry.id] ?? { y: 2025, m: 1, label: "" };

    return {
      id: entry.id,
      company: entry.company,
      role: entry.role.replace("Full-Stack", "Full Stack"),
      location: entry.location,
      period: `${entry.start} · ${entry.end}`,
      current: entry.current,
      summary: entry.summary
        .replaceAll("multi-tenant", "multi tenancy")
        .replaceAll("full-stack", "full stack"),
      highlights: highlights.map((h) => ({ ...h })),
      Icon: roleIcons[entry.id] ?? BriefcaseBusiness,
      fr: COL_FR[entry.id as keyof typeof COL_FR] ?? 1,
      t: timelineT(date.y, date.m),
    };
  });
}

export function ExperienceRoadmap({
  compact = false,
  className,
}: ExperienceRoadmapProps) {
  const reduceMotion = useReducedMotion();
  const ready = useMotionReady();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(rootRef, {
    once: true,
    amount: 0.12,
    margin: "0px 0px 25% 0px",
  });

  const entries = useMemo(() => buildEntries(compact), [compact]);
  const gridTemplate = useMemo(
    () => entries.map((e) => `minmax(0,${e.fr}fr)`).join(" "),
    [entries],
  );
  const calendarTicks = useMemo(() => {
    const nodeTs = entries.map((e) => e.t);
    const picked: { key: string; label: string; t: number }[] = [];

    for (const mark of CALENDAR_MARKS) {
      const t = timelineT(mark.y, mark.m);
      const nearNode = nodeTs.some((nt) => Math.abs(nt - t) < CLEAR_OF_NODE);
      const nearTick = picked.some((p) => Math.abs(p.t - t) < CLEAR_OF_TICK);
      if (nearNode || nearTick) continue;
      picked.push({
        key: `${mark.y}-${mark.m}`,
        label: `${MONTH_RO[mark.m - 1]} ${mark.y}`,
        t,
      });
    }
    return picked;
  }, [entries]);

  const progress = useMotionValue(0);
  const lineScale = useTransform(progress, (v) => Math.max(0, Math.min(1, v)));

  const [revealed, setRevealed] = useState<Set<number>>(
    () => new Set(reduceMotion ? entries.map((_, i) => i) : []),
  );
  const [typedDone, setTypedDone] = useState<Set<number>>(
    () => new Set(reduceMotion ? entries.map((_, i) => i) : []),
  );

  const markTypedDone = useMemo(() => {
    return entries.map((_, index) => () => {
      setTypedDone((prev) => {
        if (prev.has(index)) return prev;
        const next = new Set(prev);
        next.add(index);
        return next;
      });
    });
  }, [entries]);

  // Light icons/cards the moment the bar reaches their calendar position
  useMotionValueEvent(progress, "change", (v) => {
    setRevealed((prev) => {
      let changed = false;
      const next = new Set(prev);
      entries.forEach((entry, index) => {
        if (v + 0.002 >= entry.t && !next.has(index)) {
          next.add(index);
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  });

  useEffect(() => {
    if (!ready || !inView) return;

    if (reduceMotion) {
      progress.set(1);
      setRevealed(new Set(entries.map((_, i) => i)));
      setTypedDone(new Set(entries.map((_, i) => i)));
      return;
    }

    let cancelled = false;
    let activeAnim: ReturnType<typeof animate> | null = null;

    async function run() {
      progress.set(0);
      setRevealed(new Set());
      setTypedDone(new Set());

      // Travel node-by-node so each stop lights at the right calendar mark
      for (let i = 0; i < entries.length; i++) {
        if (cancelled) return;

        activeAnim = animate(progress, entries[i].t, {
          duration: i === 0 ? 0.45 : 0.55,
          ease: [0.22, 1, 0.36, 1],
        });
        await activeAnim.finished;
        activeAnim = null;
        if (cancelled) return;

        // Ensure lit even if motion event skipped a frame
        setRevealed((prev) => new Set(prev).add(i));

        const typeMs = Math.min(entries[i].summary.length * 8, 1100);
        const bulletsMs = 100 + entries[i].highlights.length * 70;
        await wait(typeMs + bulletsMs);
      }

      // Finish the bar to "prezent"
      if (!cancelled) {
        activeAnim = animate(progress, 1, {
          duration: 0.45,
          ease: [0.22, 1, 0.36, 1],
        });
        await activeAnim.finished;
      }
    }

    void run();

    return () => {
      cancelled = true;
      activeAnim?.stop();
    };
  }, [ready, inView, reduceMotion, entries, progress]);

  return (
    <div
      ref={rootRef}
      className={cn("relative isolate overflow-hidden", className)}
    >
      <div className="relative mx-auto max-w-5xl pt-2">
        {/* Desktop calendar timeline — crushed on narrow screens, so md+ only */}
        <div className="relative z-20 mx-auto hidden h-28 w-full max-w-4xl px-4 md:block">
          <div
            className="absolute inset-x-0 top-[58%] h-px -translate-y-1/2 bg-white/15"
            aria-hidden
          />
          <motion.div
            className="absolute inset-x-0 top-[58%] h-px origin-left -translate-y-1/2 bg-[linear-gradient(90deg,#1476ef_0%,#55b6ff_100%)]"
            style={{ scaleX: lineScale }}
            aria-hidden
          />

          {calendarTicks.map(({ key, label, t }) => (
            <div
              key={key}
              className="absolute top-[58%] z-[1] -translate-x-1/2 -translate-y-full"
              style={{ left: railLeft(t) }}
            >
              <span className="mb-1.5 block text-center font-semibold text-[14px] tracking-[0.12em] text-white/50">
                {label}
              </span>
              <span
                className="mx-auto block h-3 w-px bg-white/45"
                aria-hidden
              />
            </div>
          ))}

          {entries.map((entry, index) => {
            const lit = revealed.has(index);
            const Icon = entry.Icon;

            return (
              <div
                key={entry.id}
                className="absolute top-[58%] z-10 -translate-x-1/2 -translate-y-1/2"
                style={{ left: railLeft(entry.t) }}
              >
                <motion.span
                  className={cn(
                    "inline-flex h-12 w-12 items-center justify-center rounded-2xl border transition-colors duration-300",
                    lit
                      ? "border-[var(--accent)]/40 bg-[linear-gradient(145deg,#1476ef_0%,#258cff_55%,#3ea0ff_100%)] text-white shadow-[0_12px_28px_rgba(37,140,255,0.35)]"
                      : "border-white/15 bg-[var(--bg-ink)] text-white/35",
                  )}
                  animate={
                    lit && !reduceMotion
                      ? { scale: [0.92, 1.08, 1] }
                      : { scale: 1 }
                  }
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden />
                </motion.span>
              </div>
            );
          })}
        </div>

        {/* Desktop company labels under rail */}
        <div className="relative z-10 mx-auto hidden h-16 w-full max-w-4xl px-4 md:block">
          {entries.map((entry, index) => {
            const lit = revealed.has(index);
            const isFirst = index === 0;
            const isLast = index === entries.length - 1;
            const align =
              isFirst && !isLast
                ? "right"
                : isLast && !isFirst
                  ? "left"
                  : "center";

            return (
              <div
                key={`${entry.id}-label`}
                className={cn(
                  "absolute top-1 w-[11rem]",
                  align === "right" && "-translate-x-full pr-3 text-right",
                  align === "left" && "pl-3 text-left",
                  align === "center" && "-translate-x-1/2 text-center",
                )}
                style={{ left: railLeft(entry.t) }}
              >
                <p
                  className={cn(
                    "text-xs font-semibold tracking-[0.12em] transition-colors duration-300",
                    lit
                      ? "text-[var(--accent-hover)]"
                      : "text-[var(--text-muted)]",
                  )}
                >
                  {entry.company}
                </p>
                <p className="mt-1 text-[15px] leading-snug text-[var(--text-muted)]">
                  {entry.period}
                </p>
              </div>
            );
          })}
        </div>

        {/* Mobile vertical rail */}
        <div
          className="pointer-events-none absolute bottom-4 left-[1.375rem] top-4 z-0 w-px -translate-x-1/2 bg-white/12 md:hidden"
          aria-hidden
        />
        <motion.div
          className="pointer-events-none absolute left-[1.375rem] top-4 z-0 w-px origin-top -translate-x-1/2 bg-[linear-gradient(180deg,#55b6ff_0%,#258cff_70%,transparent_100%)] md:hidden"
          style={{
            height: "calc(100% - 2rem)",
            scaleY: lineScale,
          }}
          aria-hidden
        />

        <ol
          className="relative z-0 mt-2 grid grid-cols-1 gap-10 md:mt-10 md:gap-10 md:[grid-template-columns:var(--exp-cols)]"
          style={{ ["--exp-cols"]: gridTemplate } as CSSProperties}
        >
          {entries.map((entry, index) => {
            const open = revealed.has(index);
            const bulletsReady = typedDone.has(index);
            const lit = revealed.has(index);
            const Icon = entry.Icon;
            return (
              <li
                key={entry.id}
                className="relative min-w-0 pl-14 md:pl-0"
                style={{ zIndex: entries.length - index }}
              >
                {/* Mobile node icon */}
                <motion.span
                  className={cn(
                    "absolute left-0 top-1 z-10 inline-flex h-11 w-11 items-center justify-center rounded-2xl border md:hidden",
                    lit
                      ? "border-[var(--accent)]/40 bg-[linear-gradient(145deg,#1476ef_0%,#258cff_55%,#3ea0ff_100%)] text-white shadow-[0_12px_28px_rgba(37,140,255,0.35)]"
                      : "border-white/15 bg-[var(--bg-ink)] text-white/35",
                  )}
                  animate={
                    lit && !reduceMotion
                      ? { scale: [0.92, 1.08, 1] }
                      : { scale: 1 }
                  }
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden />
                </motion.span>

                <div
                  className={cn(
                    "transition-opacity duration-500",
                    open ? "opacity-100" : "opacity-35",
                  )}
                >
                  <div className="md:hidden">
                    <p
                      className={cn(
                        "text-[15px] font-semibold tracking-[0.12em]",
                        lit
                          ? "text-[var(--accent-hover)]"
                          : "text-[var(--text-muted)]",
                      )}
                    >
                      {entry.company}
                    </p>
                    <p className="mt-0.5 text-[14px] text-[var(--text-muted)]">
                      {entry.period}
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 md:mt-0">
                    <h3 className="text-[15px] font-semibold tracking-tight text-white md:text-xl">
                      {entry.role}
                    </h3>
                    {entry.current ? (
                      <span className="text-[15px] font-medium tracking-[0.12em] text-[var(--accent-hover)]">
                        Rol actual
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1.5 text-sm text-[var(--text-muted)]">
                    {entry.location}
                  </p>

                  <div className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] md:text-[12px]">
                    {open ? (
                      <TypeLine
                        text={entry.summary}
                        active={open}
                        reduceMotion={reduceMotion}
                        onComplete={markTypedDone[index]}
                      />
                    ) : (
                      <span className="invisible whitespace-pre-wrap" aria-hidden>
                        {entry.summary}
                      </span>
                    )}
                  </div>

                  <ul className="mt-5 space-y-3">
                    {entry.highlights.map((item, hi) => (
                      <motion.li
                        key={item.title}
                        className="relative flex gap-3"
                        initial={false}
                        animate={{ opacity: bulletsReady ? 1 : 0 }}
                        transition={{
                          duration: 0.35,
                          delay: reduceMotion ? 0 : hi * 0.1,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      >
                        <span
                          className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[var(--accent)]"
                          aria-hidden
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white">
                            <BoldKeywords
                              text={item.title}
                              keywords={experienceKeywords}
                            />
                          </p>
                          <p className="mt-0.5 text-sm leading-snug text-[var(--text-secondary)]">
                            <BoldKeywords
                              text={item.subtitle}
                              keywords={experienceKeywords}
                            />
                          </p>
                        </div>
                      </motion.li>
                    ))}
                  </ul>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
