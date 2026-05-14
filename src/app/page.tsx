"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import type { ReactElement, ReactNode } from "react";
import { DashboardLayout } from "../components/dashboard/DashboardLayout";
import { FileUploader } from "../components/upload/FileUploader";
import { ColumnMappingModal } from "../components/upload/ColumnMappingModal";
import { Sidebar } from "../components/shell/Sidebar";
import { TopBar } from "../components/shell/TopBar";
import { useSurveyStore } from "../store/useSurveyStore";

function StepContainer({ children, stepKey }: { children: ReactNode; stepKey: string }): ReactElement {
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
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const rawData        = useSurveyStore((s) => s.rawData);
  const mappingConfirmed = useSurveyStore((s) => s.mappingConfirmed);
  const currentStep    = rawData.length === 0 ? "upload" : mappingConfirmed ? "dashboard" : "upload";

  return (
    <>
      <ColumnMappingModal />
      <AnimatePresence mode="wait">

        {/* ── Upload: centred hero ── */}
        {currentStep === "upload" ? (
          <StepContainer stepKey="upload">
            <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#2A2D35] via-[#0E0F11] to-[#000000] text-[#F2F3F5] px-6 py-16">
              <section className="mx-auto flex w-full max-w-4xl flex-col gap-8 text-center">
                <div className="space-y-3">
                  <h1 className="text-4xl font-bold tracking-tight text-[#F2F3F5] md:text-5xl">VURA</h1>
                  <p className="mx-auto max-w-2xl text-base text-[#8B8D98] md:text-lg">
                    Universal Survey Analysis Dashboard untuk mengolah raw CSV menjadi insight interaktif.
                  </p>
                </div>
                <FileUploader />
              </section>
            </main>
          </StepContainer>
        ) : null}

        {/* ── Dashboard: SaaS shell ── */}
        {currentStep === "dashboard" ? (
          <StepContainer stepKey="dashboard">
            <div className="flex h-screen overflow-hidden bg-gradient-to-br from-[#2A2D35] via-[#0E0F11] to-[#000000] text-[#F2F3F5]">
              {isMobileMenuOpen && (
                <div 
                  className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden" 
                  onClick={() => setIsMobileMenuOpen(false)}
                />
              )}
              <Sidebar isMobileMenuOpen={isMobileMenuOpen} setIsMobileMenuOpen={setIsMobileMenuOpen} />
              <div className="flex flex-1 flex-col overflow-hidden">
                <TopBar toggleMobileMenu={() => setIsMobileMenuOpen((prev) => !prev)} />
                <main className="flex-1 overflow-y-auto bg-transparent px-8 py-8">
                  <DashboardLayout />
                </main>
              </div>
            </div>
          </StepContainer>
        ) : null}

      </AnimatePresence>
    </>
  );
}
