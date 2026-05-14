"use client";

import { motion } from "framer-motion";
import type { ReactElement, ReactNode } from "react";
import {
  calculateGroupMeans,
  calculateScoreDistribution,
  calculateTotalRespondents,
} from "../../lib/dataCalculations";
import { useSurveyStore } from "../../store/useSurveyStore";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { ExportButton } from "./ExportButton";
import { RawDataTable } from "./RawDataTable";
import { VariableGrouper } from "./VariableGrouper";
import { GroupRadarChart } from "./charts/GroupRadarChart";
import { ScoreDistributionChart } from "./charts/ScoreDistributionChart";
import { GroupMixedChart } from "./charts/GroupMixedChart";
import { SentimentWidget } from "./SentimentWidget";

// ─── Animation variants ───────────────────────────────────────────────────────

const container = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const item = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.32 } },
};

// ─── BentoCard wrapper ────────────────────────────────────────────────────────

interface BentoCardProps {
  children: ReactNode;
  className?: string;
}

function BentoCard({ children, className }: BentoCardProps): ReactElement {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl bg-[#161719] border border-white/5 shadow-none p-4 md:p-6",
        className,
      )}
    >
      {children}
    </div>
  );
}

// ─── Stat tile ────────────────────────────────────────────────────────────────

interface StatTileProps {
  title: string;
  value: string | number;
  description?: string;
}

function StatTile({ title, value, description }: StatTileProps): ReactElement {
  return (
    <BentoCard className="p-5">
      <p className="text-xs font-medium uppercase tracking-wider text-[#8B8D98]">{title}</p>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-[#F2F3F5]">{value}</p>
      {description && <p className="mt-1 text-xs text-[#8B8D98]">{description}</p>}
    </BentoCard>
  );
}

// ─── DashboardLayout ──────────────────────────────────────────────────────────

export function DashboardLayout(): ReactElement {
  const rawData               = useSurveyStore((s) => s.rawData);
  const fileName              = useSurveyStore((s) => s.fileName);
  const variableGroups        = useSurveyStore((s) => s.variableGroups);
  const resetSurveyState      = useSurveyStore((s) => s.resetSurveyState);
  const setColumnMappingModalOpen = useSurveyStore((s) => s.setColumnMappingModalOpen);

  const totalRespondents    = calculateTotalRespondents(rawData);
  const groupMeans          = calculateGroupMeans(rawData, variableGroups);
  const overallDistribution = calculateScoreDistribution(rawData);

  const highestMeanGroup =
    groupMeans.length > 0
      ? groupMeans.reduce((best, cur) => (cur.mean > best.mean ? cur : best))
      : null;

  const averageOfGroups =
    groupMeans.length > 0
      ? Number((groupMeans.reduce((acc, g) => acc + g.mean, 0) / groupMeans.length).toFixed(2))
      : 0;

  const totalAnswerPoints  = overallDistribution.reduce((acc, i) => acc + i.score * i.count, 0);
  const totalAnswerCount   = overallDistribution.reduce((acc, i) => acc + i.count, 0);
  const overallLikertMean  =
    totalAnswerCount > 0 ? Number((totalAnswerPoints / totalAnswerCount).toFixed(2)) : 0;

  return (
    <section id="dashboard-content" className="space-y-4">

      {/* ── Page heading + actions ── */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-[#F2F3F5]">Dashboard</h2>
          <p className="text-sm text-[#8B8D98]">
            {fileName ? `Sumber data: ${fileName}` : "Analisis survey berbasis CSV"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ExportButton fileName={fileName ? fileName.replace(/\.[^/.]+$/, "") : "vura-dashboard"} />
          <Button variant="outline" onClick={() => setColumnMappingModalOpen(true)}>
            Re‑classify Columns
          </Button>
          <Button variant="outline" onClick={resetSurveyState}>
            Reset / Upload Baru
          </Button>
        </div>
      </div>

      {/* ── Variable Grouper ── */}
      <motion.div variants={item} initial="hidden" animate="visible">
        <BentoCard>
          <VariableGrouper />
        </BentoCard>
      </motion.div>

      {/* ── Bento grid ── */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6"
      >
        {/* Row 1 — 4 stat tiles */}
        <motion.div variants={item}>
          <StatTile title="Total Responden" value={totalRespondents} description="Jumlah baris data yang valid" />
        </motion.div>
        <motion.div variants={item}>
          <StatTile title="Grup Variabel" value={variableGroups.length} description="Custom grouping aktif" />
        </motion.div>
        <motion.div variants={item}>
          <StatTile title="Rata-rata Keseluruhan" value={overallLikertMean} description="Mean skala 1–5" />
        </motion.div>
        <motion.div variants={item}>
          <StatTile
            title="Skor Tertinggi"
            value={highestMeanGroup ? `${highestMeanGroup.mean}` : "—"}
            description={highestMeanGroup ? highestMeanGroup.groupName : "Belum ada data grup"}
          />
        </motion.div>

        {/* Row 2 — Radar + Bar charts */}
        <motion.div variants={item} className="col-span-1 md:col-span-1 lg:col-span-2">
          <BentoCard>
            <GroupRadarChart data={groupMeans} />
          </BentoCard>
        </motion.div>
        <motion.div variants={item} className="col-span-1 md:col-span-1 lg:col-span-2">
          <BentoCard>
            <ScoreDistributionChart data={overallDistribution} />
          </BentoCard>
        </motion.div>

        {/* Row 3 — Mixed Chart Full Width */}
        <motion.div variants={item} className="col-span-1 md:col-span-2 lg:col-span-4">
          <BentoCard>
            <GroupMixedChart data={groupMeans} />
          </BentoCard>
        </motion.div>

        {/* Row 4 — Sentiment Analysis AI */}
        <motion.div variants={item} className="col-span-1 md:col-span-2 lg:col-span-4">
          <BentoCard>
            <SentimentWidget />
          </BentoCard>
        </motion.div>

        {/* Row 5 — Average of groups */}
        <motion.div variants={item} className="col-span-1 md:col-span-2 lg:col-span-4">
          <StatTile
            title="Rata-rata Antar Grup"
            value={averageOfGroups}
            description="Mean dari seluruh mean grup yang dibuat user"
          />
        </motion.div>
      </motion.div>

      {/* ── Raw data table ── */}
      <motion.div variants={item} initial="hidden" animate="visible">
        <BentoCard>
          <RawDataTable />
        </BentoCard>
      </motion.div>
    </section>
  );
}
