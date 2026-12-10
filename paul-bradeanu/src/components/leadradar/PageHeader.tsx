"use client";

import { motion } from "motion/react";
import { riseTransition } from "@/components/leadradar/ui/rise";

type PageHeaderProps = {
  kicker?: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
};

export function PageHeader({ kicker, title, subtitle, action }: PageHeaderProps) {
  return (
    <motion.header
      className="lr-rise flex shrink-0 flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      style={{ animationDelay: "0.05s" }}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={riseTransition(0.05)}
    >
      <div className="min-w-0">
        {kicker ? <p className="lr-kicker">{kicker}</p> : null}
        <h1 className="lr-title mt-1">{title}</h1>
        {subtitle ? <p className="lr-subtitle">{subtitle}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </motion.header>
  );
}
