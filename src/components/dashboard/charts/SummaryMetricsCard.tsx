"use client";

import type { ReactElement } from "react";

interface SummaryMetricsCardProps {
  title: string;
  value: string | number;
  description?: string;
}

export function SummaryMetricsCard({
  title,
  value,
  description,
}: SummaryMetricsCardProps): ReactElement {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-5 shadow-sm backdrop-blur dark:border-slate-800/80 dark:bg-slate-900/70">
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
        {value}
      </p>
      {description ? (
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{description}</p>
      ) : null}
    </div>
  );
}
