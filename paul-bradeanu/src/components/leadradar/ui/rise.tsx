"use client";

import { motion, useReducedMotion } from "motion/react";
import type { DragEvent, ReactNode } from "react";

export const riseEase: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Opacity-only enter. No Y/scale — stacking transforms on parent + child
 * was what made cards tremble.
 */
export function riseTransition(delay = 0) {
  return {
    duration: 0.34,
    delay,
    ease: riseEase,
  };
}

const cardHidden = { opacity: 0 };
const cardShow = { opacity: 1 };

type MotionTag = "div" | "li" | "section" | "article" | "tr";

const motionTags = {
  div: motion.div,
  li: motion.li,
  section: motion.section,
  article: motion.article,
  tr: motion.tr,
} as const;

export function Rise({
  children,
  className,
  delay = 0,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: MotionTag;
}) {
  const reduce = useReducedMotion();
  const Comp = motionTags[as];
  return (
    <Comp
      className={className}
      initial={reduce ? false : cardHidden}
      animate={cardShow}
      transition={riseTransition(delay)}
    >
      {children}
    </Comp>
  );
}

const groupVariants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.07, delayChildren: 0.02 },
  },
};

const itemVariants = {
  hidden: cardHidden,
  show: {
    ...cardShow,
    transition: riseTransition(0),
  },
};

export function RiseGroup({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : "hidden"}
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
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: MotionTag;
}) {
  const Comp = motionTags[as];
  return (
    <Comp className={className} variants={itemVariants}>
      {children}
    </Comp>
  );
}

/** Per-card stagger for mapped lists / grid tiles. */
export function CardMotion({
  children,
  className,
  index = 0,
  baseDelay = 0.04,
  as = "div",
  opacity = 1,
  onDragOver,
  onDrop,
  ...dataAttrs
}: {
  children: ReactNode;
  className?: string;
  index?: number;
  baseDelay?: number;
  as?: MotionTag;
  /** Final opacity (e.g. 0.62 for muted discover rows). */
  opacity?: number;
  onDragOver?: (e: DragEvent<HTMLElement>) => void;
  onDrop?: (e: DragEvent<HTMLElement>) => void;
  "data-over"?: string | boolean;
  "data-dragging"?: string | boolean;
}) {
  const reduce = useReducedMotion();
  const Comp = motionTags[as];
  return (
    <Comp
      className={className}
      initial={reduce ? false : cardHidden}
      animate={{ opacity }}
      transition={riseTransition(baseDelay + index * 0.055)}
      onDragOver={onDragOver}
      onDrop={onDrop}
      {...dataAttrs}
    >
      {children}
    </Comp>
  );
}
