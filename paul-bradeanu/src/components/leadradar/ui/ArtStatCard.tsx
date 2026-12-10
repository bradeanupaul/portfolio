"use client";

import { motion } from "motion/react";
import { riseTransition } from "@/components/leadradar/ui/rise";

type ArtStatCardProps = {
  image: string;
  label: string;
  value: string;
  hint: string;
  index?: number;
};

export function ArtStatCard({
  image,
  label,
  value,
  hint,
  index = 0,
}: ArtStatCardProps) {
  return (
    <motion.div
      className="lr-art-stat lr-rise"
      style={{ animationDelay: `${0.08 + index * 0.06}s` }}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={riseTransition(0.08 + index * 0.06)}
    >
      <div className="lr-art-stat-body">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--lr-muted)]">
          {label}
        </p>
        <p
          className={
            value.length > 9
              ? "mt-1.5 text-base font-bold leading-none tabular-nums tracking-tight"
              : "mt-1.5 text-2xl font-bold tabular-nums tracking-tight sm:text-[1.75rem]"
          }
        >
          {value}
        </p>
        <p className="mt-1 text-xs text-[var(--lr-muted)]">{hint}</p>
      </div>
      <div className="lr-art-stat-media" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt="" loading="lazy" decoding="async" />
        <span className="lr-art-stat-glow" />
      </div>
    </motion.div>
  );
}
