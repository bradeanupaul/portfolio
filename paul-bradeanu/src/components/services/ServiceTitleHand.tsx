"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { useMotionReady } from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";

export function ServiceTitleHand({
  before,
  handWord,
  delay = 120,
  align = "start",
}: {
  before: string;
  handWord: string;
  after?: string;
  delay?: number;
  /** Match card text side so typewriter never fights text-align/justify. */
  align?: "start" | "end";
}) {
  const reduceMotion = useReducedMotion();
  const ready = useMotionReady();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, {
    once: true,
    amount: 0.35,
    margin: "0px 0px -12% 0px",
  });
  const active = ready && inView;
  const [shown, setShown] = useState(reduceMotion ? handWord : "");

  useEffect(() => {
    if (reduceMotion) {
      setShown(handWord);
      return;
    }

    if (!active) return;

    setShown("");
    let i = 0;
    let intervalId: number | undefined;
    const startId = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        i += 1;
        setShown(handWord.slice(0, i));
        if (i >= handWord.length) window.clearInterval(intervalId);
      }, 42);
    }, delay);

    return () => {
      window.clearTimeout(startId);
      if (intervalId) window.clearInterval(intervalId);
    };
  }, [handWord, delay, reduceMotion, active]);

  return (
    <span
      ref={ref}
      className={cn(
        "inline-flex max-w-full flex-wrap items-baseline gap-x-[0.35em]",
        align === "end" ? "justify-start lg:justify-end" : "justify-start",
      )}
    >
      <span className="min-w-0">{before}</span>
      {/* CSS grid stack locks the full word box from frame 0 — no text-align reflow */}
      <span
        className="font-hand hand-inline inline-grid text-[var(--accent-hover)]"
        aria-hidden
      >
        <span className="invisible col-start-1 row-start-1 whitespace-nowrap">
          {handWord}
        </span>
        <span className="col-start-1 row-start-1 whitespace-nowrap">{shown}</span>
      </span>
      <span className="sr-only">
        {before} {handWord}
      </span>
    </span>
  );
}
