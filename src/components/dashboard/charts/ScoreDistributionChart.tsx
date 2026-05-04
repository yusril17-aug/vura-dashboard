"use client";

import type { ReactElement } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ScoreDistributionItem } from "../../../lib/dataCalculations";

interface ScoreDistributionChartProps {
  data: ScoreDistributionItem[];
}

export function ScoreDistributionChart({ data }: ScoreDistributionChartProps): ReactElement {
  return (
    <div className="h-[360px] rounded-2xl border border-slate-200/80 bg-white/80 p-5 shadow-sm backdrop-blur dark:border-slate-800/80 dark:bg-slate-900/70">
      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
        Distribusi Frekuensi Skor
      </h3>
      <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
        Sebaran jawaban skala 1 sampai 5.
      </p>
      <ResponsiveContainer width="100%" height="80%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#64748b33" />
          <XAxis dataKey="score" tick={{ fill: "#64748b", fontSize: 12 }} />
          <YAxis allowDecimals={false} tick={{ fill: "#64748b", fontSize: 12 }} />
          <Tooltip />
          <Bar dataKey="count" radius={[8, 8, 0, 0]} fill="#06b6d4" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
