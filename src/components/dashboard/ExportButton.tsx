"use client";

import { toPng } from "html-to-image";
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
  ): Promise<string> => {
    // Tunggu sebentar agar animasi Recharts selesai
    await new Promise((res) => setTimeout(res, 500));

    // Ekstrak referensi elemen DOM dan pastikan gaya dasar diset sebelum digambar
    try {
      const dataUrl = await toPng(element, {
        backgroundColor: "#0E0F11",
        pixelRatio: 2,
        style: {
          width: "1200px", // Paksa lebar absolut untuk mencegah squishing grid/flex
        },
      });
      return dataUrl;
    } catch (error) {
      console.error("Gagal melakukan capture:", error);
      throw error;
    }
  };

  const exportAsImage = async (): Promise<void> => {
    const element = getTargetElement();
    if (!element) return;

    setIsExporting(true);
    setIsOpen(false);
    setErrorMessage("");
    try {
      const pageBackground = getComputedStyle(document.body).backgroundColor || "#0f172a";
      const dataUrl = await captureDashboard(element, pageBackground);
      const link = document.createElement("a");
      link.href = dataUrl;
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
      const pageBackground = getComputedStyle(document.body).backgroundColor || "#0f172a";
      const imageData = await captureDashboard(element, pageBackground);
      
      // Karena kita memaksa width: 1200px di toPng, rasio akan stabil.
      // Kita perlu membuat dummy image element untuk mendapatkan dimensi aslinya.
      const img = new Image();
      img.src = imageData;
      await new Promise((resolve) => { img.onload = resolve; });

      const isLandscape = img.width > img.height;
      const pdf = new jsPDF({
        orientation: isLandscape ? "landscape" : "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const imageRatio = img.width / img.height;

      const renderWidth = pageWidth;
      const renderHeight = pageWidth / imageRatio;

      let remainingHeight = renderHeight;
      let positionY = 0;

      pdf.addImage(imageData, "PNG", 0, positionY, renderWidth, renderHeight, undefined, "FAST");
      remainingHeight -= pageHeight;

      while (remainingHeight > 0) {
        positionY = remainingHeight - renderHeight;
        pdf.addPage();
        pdf.addImage(imageData, "PNG", 0, positionY, renderWidth, renderHeight, undefined, "FAST");
        remainingHeight -= pageHeight;
      }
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
        <div className="absolute right-0 z-20 mt-2 w-56 overflow-hidden rounded-2xl bg-[#161719] border border-white/5 p-1 shadow-2xl">
          <button
            type="button"
            onClick={exportAsPdf}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-[#F2F3F5] transition-colors hover:bg-white/5"
          >
            <FileText className="h-4 w-4 text-[#6CCFF6]" />
            Export as PDF
          </button>
          <button
            type="button"
            onClick={exportAsImage}
            className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-[#F2F3F5] transition-colors hover:bg-white/5"
          >
            <FileImage className="h-4 w-4 text-[#6CCFF6]" />
            Export as Image (PNG)
          </button>
        </div>
      ) : null}
      {errorMessage ? <p className="mt-2 text-xs text-rose-500">{errorMessage}</p> : null}
    </div>
  );
}
