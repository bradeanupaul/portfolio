"use client";

import { useState } from "react";

type LeadPlacePhotoProps = {
  src: string;
  alt: string;
};

/** Place photo on the hero's right edge. Hidden if the URL fails, so the title keeps its full width. */
export function LeadPlacePhoto({ src, alt }: LeadPlacePhotoProps) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  return (
    <div className="lr-lead-hero-media">
      {/* Arbitrary Google photo hosts — next/image would need a remote pattern per host. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className="lr-lead-hero-img"
        decoding="async"
        fetchPriority="high"
        onError={() => setFailed(true)}
      />
      <span className="lr-lead-hero-fade" aria-hidden />
    </div>
  );
}
