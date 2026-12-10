"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

export const riseEase: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function riseTransition(delay = 0) {
  return {
    duration: 0.46,
    delay,
    ease: riseEase,
  };
}

export function Rise({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={className ? `lr-rise ${className}` : "lr-rise"}
      style={{ animationDelay: `${delay}s` }}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={riseTransition(delay)}
    >
      {children}
    </motion.div>
  );
}

const groupVariants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.07, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.44, ease: riseEase },
  },
};

export function RiseGroup({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={className ? `lr-rise-group ${className}` : "lr-rise-group"}
      initial="hidden"
      animate="show"
      variants={groupVariants}
    >
      {children}
    </motion.div>
  );
}

export function RiseItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      className={className ? `lr-rise ${className}` : "lr-rise"}
      variants={itemVariants}
    >
      {children}
    </motion.div>
  );
}
