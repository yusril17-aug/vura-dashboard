"use client";

import { motion } from "framer-motion";
import type { ReactElement } from "react";
import {
  calculateGroupMeans,
  calculateScoreDistribution,
  calculateTotalRespondents,
} from "../../lib/dataCalculations";
import { useSurveyStore } from "../../store/useSurveyStore";
import { Button } from "../ui/button";
import { ExportButton } from "./ExportButton";
import { RawDataTable } from "./RawDataTable";
import { GroupRadarChart } from "./charts/GroupRadarChart";
import { ScoreDistributionChart } from "./charts/ScoreDistributionChart";
import { SummaryMetricsCard } from "./charts/SummaryMetricsCard";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

export function DashboardLayout(): ReactElement {
  const rawData = useSurveyStore((state) => state.rawData);
  const fileName = useSurveyStore((state) => state.fileName);
  const variableGroups = useSurveyStore((state) => state.variableGroups);
  const resetSurveyState = useSurveyStore((state) => state.resetSurveyState);

  const totalRespondents = calculateTotalRespondents(rawData);
  const groupMeans = calculateGroupMeans(rawData, variableGroups);
  const overallDistribution = calculateScoreDistribution(rawData);

  const highestMeanGroup =
    groupMeans.length > 0 ? groupMeans.reduce((best, current) => (current.mean > best.mean ? current : best)) : null;
  const averageOfGroups =
    groupMeans.length > 0
      ? Number((groupMeans.reduce((acc, group) => acc + group.mean, 0) / groupMeans.length).toFixed(2))
      : 0;
  const totalAnswerPoints = overallDistribution.reduce((acc, item) => acc + item.score * item.count, 0);
  const totalAnswerCount = overallDistribution.reduce((acc, item) => acc + item.count, 0);
  const overallLikertMean = totalAnswerCount > 0 ? Number((totalAnswerPoints / totalAnswerCount).toFixed(2)) : 0;

  return (
    <section className="mx-auto w-full max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">VURA Dashboard</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {fileName ? `Data sumber: ${fileName}` : "Analisis survey berbasis CSV"}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ExportButton fileName={fileName ? fileName.replace(/\.[^/.]+$/, "") : "vura-dashboard"} />
          <Button variant="outline" onClick={resetSurveyState}>
            Reset / Upload Data Baru
          </Button>
        </div>
      </div>

      <motion.div
        id="dashboard-content"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:grid-cols-4"
      >
        <motion.div variants={itemVariants}>
          <SummaryMetricsCard
            title="Total Responden"
            value={totalRespondents}
            description="Jumlah baris data yang valid"
          />
        </motion.div>
        <motion.div variants={itemVariants}>
          <SummaryMetricsCard
            title="Jumlah Grup Variabel"
            value={variableGroups.length}
            description="Custom grouping aktif"
          />
        </motion.div>
        <motion.div variants={itemVariants}>
          <SummaryMetricsCard
            title="Rata-rata Keseluruhan"
            value={overallLikertMean}
            description="Mean skala 1-5"
          />
        </motion.div>
        <motion.div variants={itemVariants}>
          <SummaryMetricsCard
            title="Skor Tertinggi"
            value={highestMeanGroup ? `${highestMeanGroup.mean} (${highestMeanGroup.groupName})` : "-"}
            description={highestMeanGroup ? "Grup dengan mean tertinggi" : "Belum ada data grup"}
          />
        </motion.div>
        <motion.div variants={itemVariants} className="md:col-span-3 lg:col-span-2">
          <GroupRadarChart data={groupMeans} />
        </motion.div>
        <motion.div variants={itemVariants} className="md:col-span-3 lg:col-span-2">
          <ScoreDistributionChart data={overallDistribution} />
        </motion.div>
        <motion.div variants={itemVariants} className="md:col-span-3 lg:col-span-4">
          <SummaryMetricsCard
            title="Rata-rata Antar Grup"
            value={averageOfGroups}
            description="Mean dari seluruh mean grup yang dibuat user"
          />
        </motion.div>
      </motion.div>

      <motion.div
        variants={itemVariants}
        initial="hidden"
        animate="visible"
        transition={{ delay: 0.3 }}
      >
        <RawDataTable />
      </motion.div>
    </section>
  );
}
