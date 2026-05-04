"use client";

import type { ReactElement } from "react";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import type { GroupMeanResult } from "../../../lib/dataCalculations";

interface GroupRadarChartProps {
  data: GroupMeanResult[];
}

export function GroupRadarChart({ data }: GroupRadarChartProps): ReactElement {
  return (
    <div className="h-[360px] rounded-2xl border border-slate-200/80 bg-white/80 p-5 shadow-sm backdrop-blur dark:border-slate-800/80 dark:bg-slate-900/70">
      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
        Perbandingan Mean Antar Grup
      </h3>
      <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
        Nilai rata-rata setiap variable grouping.
      </p>
      <ResponsiveContainer width="100%" height="80%">
        <RadarChart data={data}>
          <PolarGrid stroke="#64748b33" />
          <PolarAngleAxis dataKey="groupName" tick={{ fill: "#64748b", fontSize: 12 }} />
          <PolarRadiusAxis domain={[0, 5]} tick={{ fill: "#64748b", fontSize: 11 }} />
          <Tooltip />
          <Radar
            name="Mean"
            dataKey="mean"
            stroke="#0ea5e9"
            fill="#0ea5e9"
            fillOpacity={0.35}
            isAnimationActive
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
