"use client";

import Image from "next/image";

type ArtStatCardProps = {
  image: string;
  label: string;
  value: string;
  hint: string;
};

export function ArtStatCard({ image, label, value, hint }: ArtStatCardProps) {
  return (
    <div className="lr-art-stat">
      <div className="lr-art-stat-body">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--lr-muted)]">
          {label}
        </p>
        <p className="mt-1.5 text-2xl font-bold tabular-nums tracking-tight sm:text-[1.75rem]">
          {value}
        </p>
        <p className="mt-1 text-xs text-[var(--lr-muted)]">{hint}</p>
      </div>
      <div className="lr-art-stat-media" aria-hidden>
        <Image
          src={image}
          alt=""
          fill
          sizes="140px"
          className="object-cover"
          priority={false}
        />
        <span className="lr-art-stat-glow" />
      </div>
    </div>
  );
}
