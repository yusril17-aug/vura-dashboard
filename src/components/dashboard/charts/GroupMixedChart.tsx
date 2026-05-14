"use client";

import type { ReactElement } from "react";
import {
  Bar,
  BarChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { GroupMeanResult } from "../../../lib/dataCalculations";

interface GroupMixedChartProps {
  data: GroupMeanResult[];
}

export function GroupMixedChart({ data }: GroupMixedChartProps): ReactElement {

  // Jika tidak ada data grup, pastikan chart tidak crash
  if (data.length === 0) {
    return (
      <div className="flex flex-col h-[280px] md:h-[360px] items-center justify-center text-center">
        <p className="text-sm text-[#8B8D98]">Belum ada grup yang dibuat.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[300px] md:h-[360px]">
      <div className="mb-6">
        <h3 className="text-lg md:text-xl font-semibold text-[#F2F3F5]">Peringkat Rata-rata Grup</h3>
        <p className="text-xs md:text-sm text-[#8B8D98]">
          Perbandingan skor rata-rata (Mean) antar grup secara horizontal dengan batas target (4.0).
        </p>
      </div>
      
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
        <BarChart 
          data={data} 
          layout="vertical" 
          margin={{ top: 0, right: 30, bottom: 0, left: 10 }}
          barCategoryGap="25%"
        >
          <XAxis 
            type="number" 
            domain={[0, 5]} 
            hide={true} 
          />
          <YAxis 
            dataKey="groupName" 
            type="category" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: "#F2F3F5", fontSize: 13, fontWeight: 500 }} 
            width={80}
          />
          <Tooltip
            cursor={{ fill: "rgba(255,255,255,0.02)" }}
            contentStyle={{
              backgroundColor: "#0E0F11",
              borderColor: "rgba(255,255,255,0.05)",
              borderRadius: "12px",
              color: "#F2F3F5",
              boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5)",
            }}
            itemStyle={{ color: "#F2F3F5", fontWeight: 500 }}
            labelStyle={{ color: "#8B8D98", marginBottom: "4px" }}
            formatter={(value: number) => [`${value} / 5.0`, "Mean"]}
          />
          
          {/* Garis target yang super tipis dan elegan */}
          <ReferenceLine 
            x={4.0} 
            stroke="#8B8D98" 
            strokeWidth={1} 
            strokeDasharray="3 4" 
            opacity={0.4} 
            label={{ position: "top", value: "Target 4.0", fill: "#8B8D98", fontSize: 10 }}
          />

          <Bar 
            dataKey="mean" 
            name="Rata-rata (Mean)" 
            fill="#6CCFF6" 
            radius={[0, 6, 6, 0]} 
            background={{ fill: "rgba(255,255,255,0.03)", radius: 6 }}
          />
        </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
