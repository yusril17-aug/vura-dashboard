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
    <div className="flex flex-col h-[280px] md:h-[350px]">
      <div className="mb-4">
        <h3 className="text-lg md:text-xl font-semibold text-[#F2F3F5]">
          Perbandingan Mean Antar Grup
        </h3>
        <p className="text-xs md:text-sm text-[#8B8D98]">
          Nilai rata-rata setiap variable grouping.
        </p>
      </div>
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data}>
          <PolarGrid stroke="rgba(255,255,255,0.08)" />
          <PolarAngleAxis dataKey="groupName" tick={{ fill: "#8B8D98", fontSize: 12 }} />
          <PolarRadiusAxis domain={[0, 5]} tick={false} axisLine={false} />
          <Tooltip />
          <Radar
            name="Mean"
            dataKey="mean"
            stroke="#6CCFF6"
            fill="#6CCFF6"
            fillOpacity={0.25}
            isAnimationActive
          />
        </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
