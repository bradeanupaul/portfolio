"use client";

/** Instant jump to top (route changes). Lenis removed site-wide. */
export function scrollWindowToTop() {
  window.scrollTo(0, 0);
}

/**
 * Smooth wheel scrolling removed — felt heavy.
 * Kept as a no-op so any leftover imports stay safe.
 */
export function SmoothScroll() {
  return null;
}
