"use client";

import { MotionConfig } from "motion/react";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * Remounts page content on route change so card enters re-run.
 * No transform/opacity on this shell — that stacked with card Y
 * and caused the tremble.
 */
export function PageMotion({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <MotionConfig reducedMotion="user">
      <div key={pathname} className="flex h-full min-h-0 flex-col">
        {children}
      </div>
    </MotionConfig>
  );
}
