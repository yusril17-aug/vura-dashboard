"use client";

import { useState } from "react";
import type { ReactElement } from "react";
import { Sparkles, Loader2, AlertCircle } from "lucide-react";
import { useSurveyStore } from "../../store/useSurveyStore";
import { cn } from "../../lib/utils";

interface SentimentResult {
  sentiment: {
    positif: number;
    netral: number;
    negatif: number;
  };
  ringkasan: string;
}

export function SentimentWidget(): ReactElement {
  const rawData = useSurveyStore((s) => s.rawData);
  const columnClassification = useSurveyStore((s) => s.columnClassification);

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SentimentResult | null>(null);
  const [error, setError] = useState("");

  // Ekstrak data opini dari kolom yang diklasifikasikan sebagai OPINION
  const opinionColumns = Object.keys(columnClassification).filter(
    (col) => columnClassification[col] === "OPINION"
  );

  const opinionData: string[] = [];
  if (opinionColumns.length > 0) {
    rawData.forEach((row) => {
      opinionColumns.forEach((col) => {
        const val = row[col];
        if (typeof val === "string" && val.trim().length > 0) {
          opinionData.push(val.trim());
        }
      });
    });
  }

  const handleAnalyze = async () => {
    if (opinionData.length === 0) return;
    
    setIsLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ opinions: opinionData }),
      });

      if (!res.ok) {
        let errMessage = "Gagal menghubungi server analisis AI.";
        try {
          const errData = await res.json();
          if (errData.error) errMessage = errData.error;
        } catch (_) {} // If not JSON, fallback to default
        throw new Error(errMessage);
      }

      const data = await res.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan saat memproses data.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-full flex-col">
      {/* ── Header & Trigger ── */}
      <div className="mb-6 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h3 className="text-lg md:text-xl font-semibold text-[#F2F3F5]">Analisis Sentimen Opini (AI)</h3>
          <p className="mt-1 text-xs md:text-sm text-[#8B8D98]">
            {opinionData.length > 0 
              ? `${opinionData.length} ulasan teks siap dianalisis.` 
              : "Tidak ada data berlabel OPINION yang terdeteksi."}
          </p>
        </div>
        <button
          onClick={handleAnalyze}
          disabled={opinionData.length === 0 || isLoading}
          className={cn(
            "flex shrink-0 items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold transition-all",
            opinionData.length > 0 && !isLoading
              ? "bg-[#6CCFF6]/10 text-[#6CCFF6] border border-[#6CCFF6]/20 hover:bg-[#6CCFF6]/20 hover:scale-[1.02] active:scale-[0.98]"
              : "cursor-not-allowed bg-white/5 text-[#8B8D98] border border-transparent"
          )}
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Menganalisis...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Jalankan Analisis AI
            </>
          )}
        </button>
      </div>

      {/* ── Result Area ── */}
      <div className="flex-1 rounded-xl border border-white/5 bg-white/[0.02] p-5">
        {isLoading ? (
          <div className="flex h-full flex-col items-center justify-center gap-4 py-8">
            <div className="relative flex h-12 w-12 items-center justify-center">
              <div className="absolute inset-0 animate-ping rounded-full bg-[#6CCFF6]/20" />
              <Sparkles className="relative h-6 w-6 animate-pulse text-[#6CCFF6]" />
            </div>
            <p className="animate-pulse text-sm font-medium text-[#8B8D98]">
              AI sedang membaca {opinionData.length} ulasan...
            </p>
          </div>
        ) : error ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 py-8 text-rose-400">
            <AlertCircle className="h-6 w-6" />
            <p className="text-sm">{error}</p>
          </div>
        ) : result ? (
          <div className="flex h-full flex-col gap-6 md:flex-row">
            {/* Indikator Persentase */}
            <div className="flex w-full flex-col justify-center gap-5 md:w-1/3">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-[#F2F3F5]">Positif</span>
                  <span className="text-[#6CCFF6]">{result.sentiment.positif}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/5">
                  <div 
                    className="h-full rounded-full bg-[#6CCFF6] transition-all duration-1000 ease-out" 
                    style={{ width: `${result.sentiment.positif}%` }} 
                  />
                </div>
              </div>
              
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-[#F2F3F5]">Netral</span>
                  <span className="text-slate-400">{result.sentiment.netral}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/5">
                  <div 
                    className="h-full rounded-full bg-slate-400 transition-all duration-1000 ease-out" 
                    style={{ width: `${result.sentiment.netral}%` }} 
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-[#F2F3F5]">Negatif</span>
                  <span className="text-rose-400">{result.sentiment.negatif}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/5">
                  <div 
                    className="h-full rounded-full bg-rose-400 transition-all duration-1000 ease-out" 
                    style={{ width: `${result.sentiment.negatif}%` }} 
                  />
                </div>
              </div>
            </div>

            {/* Ringkasan Eksekutif */}
            <div className="flex-1 rounded-lg border border-white/5 bg-[#0E0F11] p-5 shadow-inner">
              <h4 className="mb-3 text-[11px] font-bold tracking-wider text-[#8B8D98] uppercase">
                Ringkasan Eksekutif AI
              </h4>
              <p className="text-sm leading-relaxed text-[#F2F3F5]">
                {result.ringkasan}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center py-10 text-center">
            <Sparkles className="mb-3 h-8 w-8 text-white/5" />
            <p className="text-sm text-[#8B8D98]">
              Klik tombol di atas untuk memulai pemrosesan bahasa alami.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
