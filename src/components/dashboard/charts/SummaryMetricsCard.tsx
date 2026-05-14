"use client";

import type { ReactElement } from "react";

interface SummaryMetricsCardProps {
  title: string;
  value: string | number;
  description?: string;
}

export function SummaryMetricsCard({ title, value, description }: SummaryMetricsCardProps): ReactElement {
  return (
    <div className="overflow-hidden rounded-[32px] bg-[#161719] border border-white/5 p-5 shadow-none">
      <p className="text-xs font-medium uppercase tracking-wider text-[#8B8D98]">{title}</p>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-[#F2F3F5]">{value}</p>
      {description ? <p className="mt-1 text-xs text-[#8B8D98]">{description}</p> : null}
    </div>
  );
}
