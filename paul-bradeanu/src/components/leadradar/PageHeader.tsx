"use client";

import { Rise } from "@/components/leadradar/ui/rise";

type PageHeaderProps = {
  kicker?: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
};

export function PageHeader({ kicker, title, subtitle, action }: PageHeaderProps) {
  return (
    <Rise
      delay={0.02}
      className="flex shrink-0 flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
    >
      <div className="min-w-0">
        {kicker ? <p className="lr-kicker">{kicker}</p> : null}
        <h1 className="lr-title mt-1">{title}</h1>
        {subtitle ? <p className="lr-subtitle">{subtitle}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </Rise>
  );
}
