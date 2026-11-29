"use client";

import type { ReactNode } from "react";

/**
 * Passthrough — Lenis smooth scroll removed (felt heavy on demos).
 * Kept as a wrapper so SiteShell / ScrollTrigger consumers stay stable.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

/** Compat stub — hooks that previously used Lenis still import from here if needed. */
export function useLenis() {
  return null;
}
