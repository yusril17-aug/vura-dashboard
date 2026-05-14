"use client";

import { useRef, useState } from "react";
import type { ReactElement } from "react";
import Papa from "papaparse";
import { Loader2, UploadCloud } from "lucide-react";
import { useSurveyStore, type RawRecord } from "../../store/useSurveyStore";
import { cn } from "../../lib/utils";

const ACCEPTED_TYPES = ".csv,text/csv";

export function FileUploader(): ReactElement {
  const inputRef  = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading]   = useState(false);
  const [error, setError]           = useState<string>("");

  const setRawData               = useSurveyStore((s) => s.setRawData);
  const setHeaders               = useSurveyStore((s) => s.setHeaders);
  const setFileName              = useSurveyStore((s) => s.setFileName);
  const setVariableGroups        = useSurveyStore((s) => s.setVariableGroups);
  const setMappingConfirmed      = useSurveyStore((s) => s.setMappingConfirmed);
  const setColumnClassification  = useSurveyStore((s) => s.setColumnClassification);
  const setColumnMappingModalOpen = useSurveyStore((s) => s.setColumnMappingModalOpen);

  const parseCsv = (file: File): void => {
    setIsLoading(true);
    setError("");
    Papa.parse<RawRecord>(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      complete: (results) => {
        const parsedData       = Array.isArray(results.data) ? results.data : [];
        const detectedHeaders  = (results.meta.fields?.filter((f): f is string => Boolean(f)) ?? [])
          .map((f) => f.trim()).filter(Boolean);
        setRawData(parsedData);
        setHeaders(detectedHeaders);
        setFileName(file.name);
        setVariableGroups([]);
        setMappingConfirmed(false);
        setColumnClassification({});
        setColumnMappingModalOpen(true);
        setIsLoading(false);
      },
      error: (parseError) => {
        setError(parseError.message || "Gagal memproses file CSV.");
        setIsLoading(false);
      },
    });
  };

  return (
    <div className="w-full">
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
        onDrop={(e) => { e.preventDefault(); setIsDragging(false); parseCsv(e.dataTransfer.files[0]); }}
        onClick={() => inputRef.current?.click()}
        className={cn(
          "group relative flex min-h-64 w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed bg-transparent px-6 text-center transition-all",
          isDragging
            ? "border-[#6CCFF6] shadow-[0_0_0_6px_rgba(108,207,246,0.15)]"
            : "border-white/5 hover:border-[#6CCFF6]/60",
          isLoading && "pointer-events-none opacity-80",
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES}
          className="hidden"
          onChange={(e) => { if (e.target.files?.[0]) parseCsv(e.target.files[0]); }}
        />
        {isLoading ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-[#6CCFF6]" />
            <p className="text-sm text-[#8B8D98]">Memproses CSV...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <UploadCloud className="h-10 w-10 text-[#8B8D98] transition-colors group-hover:text-[#6CCFF6]" />
            <div className="space-y-1">
              <p className="text-base font-medium text-[#F2F3F5]">Drag &amp; drop file CSV di sini</p>
              <p className="text-sm text-[#8B8D98]">atau klik untuk memilih file dari perangkat</p>
            </div>
          </div>
        )}
      </div>
      {error ? <p className="mt-3 text-sm text-rose-500" role="alert">{error}</p> : null}
    </div>
  );
}
