"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { ReactElement, ReactNode } from "react";
import { DashboardLayout } from "../components/dashboard/DashboardLayout";
import { FileUploader } from "../components/upload/FileUploader";
import { VariableMapper } from "../components/upload/VariableMapper";
import { useSurveyStore } from "../store/useSurveyStore";

function StepContainer({
  children,
  stepKey,
}: {
  children: ReactNode;
  stepKey: string;
}): ReactElement {
  return (
    <motion.div
      key={stepKey}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="w-full"
    >
      {children}
    </motion.div>
  );
}

export default function Home(): ReactElement {
  const rawData = useSurveyStore((state) => state.rawData);
  const mappingConfirmed = useSurveyStore((state) => state.mappingConfirmed);

  const currentStep = rawData.length === 0 ? "upload" : mappingConfirmed ? "dashboard" : "mapper";

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 px-6 py-16 dark:from-slate-950 dark:to-slate-900">
      <AnimatePresence mode="wait">
        {currentStep === "upload" ? (
          <StepContainer stepKey="upload">
            <section className="mx-auto flex w-full max-w-4xl flex-col gap-8 text-center">
              <div className="space-y-3">
                <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100 md:text-5xl">
                  VURA
                </h1>
                <p className="mx-auto max-w-2xl text-base text-slate-600 dark:text-slate-300 md:text-lg">
                  Universal Survey Analysis Dashboard untuk mengolah raw CSV menjadi insight interaktif.
                </p>
              </div>
              <FileUploader />
            </section>
          </StepContainer>
        ) : null}

        {currentStep === "mapper" ? (
          <StepContainer stepKey="mapper">
            <section className="mx-auto w-full max-w-6xl">
              <VariableMapper />
            </section>
          </StepContainer>
        ) : null}

        {currentStep === "dashboard" ? (
          <StepContainer stepKey="dashboard">
            <DashboardLayout />
          </StepContainer>
        ) : null}
      </AnimatePresence>
    </main>
  );
}
