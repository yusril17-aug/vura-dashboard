"use client";

import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { ChevronDown, FileImage, FileText, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ReactElement } from "react";
import { Button } from "../ui/button";

interface ExportButtonProps {
  targetId?: string;
  fileName?: string;
}

export function ExportButton({
  targetId = "dashboard-content",
  fileName = "vura-dashboard",
}: ExportButtonProps): ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent): void => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getTargetElement = (): HTMLElement | null => {
    return document.getElementById(targetId);
  };

  const captureDashboard = async (
    element: HTMLElement,
    backgroundColor: string | null,
  ): Promise<HTMLCanvasElement> => {
    const applyFallbackPalette = (doc: Document): void => {
      const style = doc.createElement("style");
      style.textContent = `
        .text-slate-900, .text-slate-800, .text-slate-700, .text-slate-600, .text-slate-500, .text-slate-400 { color: #0f172a !important; }
        .dark .text-slate-100, .dark .text-slate-200, .dark .text-slate-300, .dark .text-slate-400 { color: #e2e8f0 !important; }
        .bg-white, .bg-white\\/80, .bg-white\\/90, .bg-slate-50, .bg-slate-100 { background-color: #ffffff !important; }
        .dark .bg-slate-900, .dark .bg-slate-900\\/70, .dark .bg-slate-900\\/80, .dark .bg-slate-800, .dark .bg-slate-800\\/40 { background-color: #0f172a !important; }
        .border-slate-100, .border-slate-200, .border-slate-300 { border-color: #e2e8f0 !important; }
        .dark .border-slate-700, .dark .border-slate-800 { border-color: #334155 !important; }
      `;
      doc.head.appendChild(style);
    };

    try {
      return await html2canvas(element, {
        scale: 2,
        backgroundColor,
        useCORS: true,
        logging: false,
        foreignObjectRendering: true,
      });
    } catch {
      return html2canvas(element, {
        scale: 2,
        backgroundColor,
        useCORS: true,
        logging: false,
        onclone: applyFallbackPalette,
      });
    }
  };

  const exportAsImage = async (): Promise<void> => {
    const element = getTargetElement();
    if (!element) return;

    setIsExporting(true);
    setIsOpen(false);
    setErrorMessage("");
    try {
      const canvas = await captureDashboard(element, null);
      const link = document.createElement("a");
      link.href = canvas.toDataURL("image/png");
      link.download = `${fileName}.png`;
      link.click();
    } catch {
      setErrorMessage("Export PNG gagal. Coba refresh halaman lalu ulangi.");
    } finally {
      setIsExporting(false);
    }
  };

  const exportAsPdf = async (): Promise<void> => {
    const element = getTargetElement();
    if (!element) return;

    setIsExporting(true);
    setIsOpen(false);
    setErrorMessage("");
    try {
      const canvas = await captureDashboard(element, "#0f172a");
      const imageData = canvas.toDataURL("image/png");
      const isLandscape = canvas.width > canvas.height;
      const pdf = new jsPDF({
        orientation: isLandscape ? "landscape" : "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imageRatio = canvas.width / canvas.height;
      const pageRatio = pageWidth / pageHeight;

      let renderWidth = pageWidth;
      let renderHeight = pageHeight;
      if (imageRatio > pageRatio) {
        renderHeight = pageWidth / imageRatio;
      } else {
        renderWidth = pageHeight * imageRatio;
      }

      const x = (pageWidth - renderWidth) / 2;
      const y = (pageHeight - renderHeight) / 2;

      pdf.addImage(imageData, "PNG", x, y, renderWidth, renderHeight, undefined, "FAST");
      pdf.save(`${fileName}.pdf`);
    } catch {
      setErrorMessage("Export PDF gagal. Coba refresh halaman lalu ulangi.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="relative" ref={menuRef}>
      <Button
        variant="outline"
        className="gap-2"
        onClick={() => setIsOpen((prev) => !prev)}
        disabled={isExporting}
      >
        {isExporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
        Export Report
        <ChevronDown className="h-4 w-4" />
      </Button>

      {isOpen ? (
        <div className="absolute right-0 z-20 mt-2 w-56 rounded-xl border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={exportAsPdf}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <FileText className="h-4 w-4 text-sky-500" />
            Export as PDF
          </button>
          <button
            type="button"
            onClick={exportAsImage}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <FileImage className="h-4 w-4 text-cyan-500" />
            Export as Image (PNG)
          </button>
        </div>
      ) : null}
      {errorMessage ? <p className="mt-2 text-xs text-rose-500">{errorMessage}</p> : null}
    </div>
  );
}
