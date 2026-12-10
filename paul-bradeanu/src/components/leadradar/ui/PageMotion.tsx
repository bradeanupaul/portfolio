"use client";

import { motion, MotionConfig } from "motion/react";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { riseEase } from "@/components/leadradar/ui/rise";

export function PageMotion({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <MotionConfig reducedMotion="never">
      <motion.div
        key={pathname}
        className="lr-enter flex h-full min-h-0 flex-col"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: riseEase }}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}
