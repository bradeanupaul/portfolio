"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { usePathname } from "next/navigation";

/**
 * Route fade — never hide the first paint (LCP).
 * First load: content stays visible. Later navigations: short opacity/y only.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const firstPaint = useRef(true);

  useEffect(() => {
    firstPaint.current = false;
  }, [pathname]);

  if (reduceMotion) {
    return <>{children}</>;
  }

  const skipHide = firstPaint.current;

  return (
    <motion.div
      key={pathname}
      initial={skipHide ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
