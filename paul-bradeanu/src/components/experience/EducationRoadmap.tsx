"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarDays, GraduationCap, School } from "lucide-react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { educationEntries } from "@/data/experience";
import { useMotionReady } from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";

const stepIcons = [GraduationCap, GraduationCap, School] as const;

function wait(ms: number) {
  return new Promise<void>((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export function EducationRoadmap() {
  const reduceMotion = useReducedMotion();
  const ready = useMotionReady();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const inView = useInView(rootRef, {
    once: true,
    amount: 0.28,
    margin: "0px 0px -10% 0px",
  });

  const last = Math.max(educationEntries.length - 1, 1);
  const progress = useMotionValue(0);
  const lineScale = useTransform(progress, (v) => Math.max(0, Math.min(1, v)));

  const [revealed, setRevealed] = useState<Set<number>>(
    () => new Set(reduceMotion ? educationEntries.map((_, i) => i) : []),
  );

  useEffect(() => {
    if (!ready || !inView) return;

    if (reduceMotion) {
      progress.set(1);
      setRevealed(new Set(educationEntries.map((_, i) => i)));
      return;
    }

    let cancelled = false;
    let activeAnim: ReturnType<typeof animate> | null = null;

    async function run() {
      progress.set(0);
      setRevealed(new Set());

      for (let i = 0; i < educationEntries.length; i++) {
        if (cancelled) return;
        const target = i / last;
        activeAnim = animate(progress, target, {
          duration: i === 0 ? 0.45 : 0.75,
          ease: [0.22, 1, 0.36, 1],
        });
        await activeAnim.finished;
        activeAnim = null;
        if (cancelled) return;

        setRevealed((prev) => new Set(prev).add(i));
        await wait(480);
      }

      if (!cancelled) {
        activeAnim = animate(progress, 1, {
          duration: 0.35,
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
  }, [ready, inView, reduceMotion, last, progress]);

  return (
    <div ref={rootRef} className="relative mt-10">
      {/* Line centered on 48px / 56px icons: 24px / 28px */}
      <div
        className="pointer-events-none absolute bottom-8 left-6 top-8 z-0 w-px -translate-x-1/2 bg-white/12 md:left-7"
        aria-hidden
      />
      <motion.div
        className="pointer-events-none absolute left-6 top-8 z-0 w-px origin-top -translate-x-1/2 bg-[linear-gradient(180deg,#55b6ff_0%,#258cff_70%,transparent_100%)] md:left-7"
        style={{
          height: "calc(100% - 4rem)",
          scaleY: lineScale,
        }}
        aria-hidden
      />

      <ol className="relative z-[1] space-y-6 md:space-y-8">
        {educationEntries.map((entry, index) => {
          const StepIcon = stepIcons[index] ?? GraduationCap;
          const isCurrent = entry.period.includes("prezent");
          const open = revealed.has(index);

          return (
            <li key={entry.id} className="relative pl-16 md:pl-20">
              <motion.span
                className={cn(
                  "absolute left-0 top-5 z-20 inline-flex h-12 w-12 items-center justify-center rounded-2xl border text-white md:h-14 md:w-14",
                  open
                    ? "border-[var(--accent)]/35 bg-[linear-gradient(145deg,#1476ef_0%,#258cff_55%,#3ea0ff_100%)] shadow-[0_12px_28px_rgba(37,140,255,0.32)]"
                    : "border-white/15 bg-[var(--bg-ink)] text-white/40",
                )}
                initial={false}
                animate={
                  open && !reduceMotion
                    ? { scale: [0.92, 1.06, 1] }
                    : { scale: 1 }
                }
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <StepIcon className="h-5 w-5 md:h-6 md:w-6" aria-hidden />
              </motion.span>

              <motion.article
                className="relative z-10 overflow-hidden rounded-[24px] border border-white/15 bg-black/40 p-5 shadow-[0_18px_44px_rgba(4,10,18,0.28)] md:p-6"
                initial={false}
                animate={
                  open
                    ? { opacity: 1, y: 0 }
                    : {
                        opacity: reduceMotion ? 1 : 0.4,
                        y: reduceMotion ? 0 : 10,
                      }
                }
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="relative flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[11px] tracking-[0.14em] text-[var(--accent-hover)]">
                    <CalendarDays className="h-3.5 w-3.5" aria-hidden />
                    {entry.period}
                  </span>
                  {isCurrent ? (
                    <span className="text-[11px] font-medium text-[var(--accent-hover)]">
                      În curs
                    </span>
                  ) : null}
                </div>
                <h3 className="relative mt-3 text-xl font-semibold tracking-tight text-white">
                  {entry.degree}
                </h3>
                <p className="relative mt-1.5 text-sm text-[var(--text-secondary)] md:text-base">
                  {entry.school}
                  {entry.faculty ? ` · ${entry.faculty}` : ""}
                </p>
                {entry.detail ? (
                  <p className="relative mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
                    {entry.detail}
                  </p>
                ) : null}
              </motion.article>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
