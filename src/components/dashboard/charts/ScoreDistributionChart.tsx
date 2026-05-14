"use client";

import type { ReactElement } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ScoreDistributionItem } from "../../../lib/dataCalculations";

interface ScoreDistributionChartProps {
  data: ScoreDistributionItem[];
}

export function ScoreDistributionChart({ data }: ScoreDistributionChartProps): ReactElement {
  return (
    <div className="flex flex-col h-[280px] md:h-[350px]">
      <div className="mb-4">
        <h3 className="text-lg md:text-xl font-semibold text-[#F2F3F5]">
          Distribusi Frekuensi Skor
        </h3>
        <p className="text-xs md:text-sm text-[#8B8D98]">
          Sebaran jawaban skala 1 sampai 5.
        </p>
      </div>
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
          <XAxis dataKey="score" tick={{ fill: "#8B8D98", fontSize: 12 }} />
          <YAxis allowDecimals={false} tick={{ fill: "#8B8D98", fontSize: 12 }} />
          <Tooltip />
          <Bar dataKey="count" radius={[8, 8, 0, 0]} fill="#6CCFF6" />
        </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
