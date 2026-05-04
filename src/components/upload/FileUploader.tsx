"use client";

import { useRef, useState } from "react";
import type { ReactElement } from "react";
import Papa from "papaparse";
import { Loader2, UploadCloud } from "lucide-react";
import { useSurveyStore, type RawRecord } from "../../store/useSurveyStore";
import { cn } from "../../lib/utils";

const ACCEPTED_TYPES = ".csv,text/csv";

export function FileUploader(): ReactElement {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const setRawData = useSurveyStore((state) => state.setRawData);
  const setHeaders = useSurveyStore((state) => state.setHeaders);
  const setFileName = useSurveyStore((state) => state.setFileName);
  const setVariableGroups = useSurveyStore((state) => state.setVariableGroups);
  const setMappingConfirmed = useSurveyStore((state) => state.setMappingConfirmed);

  const parseCsv = (file: File): void => {
    setIsLoading(true);
    setError("");

    Papa.parse<RawRecord>(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      complete: (results) => {
        const parsedData = Array.isArray(results.data) ? results.data : [];
        const detectedHeaders =
          (results.meta.fields?.filter((field): field is string => Boolean(field)) ?? [])
            .map((field) => field.trim())
            .filter(Boolean);

        setRawData(parsedData);
        setHeaders(detectedHeaders);
        setFileName(file.name);
        setVariableGroups([]);
        setMappingConfirmed(false);
        setIsLoading(false);
      },
      error: (parseError) => {
        setError(parseError.message || "Gagal memproses file CSV.");
        setIsLoading(false);
      },
    });
  };

  const onFileSelected = (file?: File): void => {
    if (!file) return;
    parseCsv(file);
  };

  return (
    <div className="w-full">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={(event) => {
          event.preventDefault();
          setIsDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          onFileSelected(event.dataTransfer.files[0]);
        }}
        className={cn(
          "group relative flex min-h-64 w-full cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed bg-white/60 px-6 text-center transition-all dark:bg-slate-900/40",
          isDragging
            ? "border-sky-500 shadow-[0_0_0_6px_rgba(14,165,233,0.15)]"
            : "border-slate-300 hover:border-sky-400 dark:border-slate-700 dark:hover:border-sky-500",
          isLoading && "pointer-events-none opacity-80",
        )}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES}
          className="hidden"
          onChange={(event) => onFileSelected(event.target.files?.[0])}
        />

        {isLoading ? (
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-sky-500" />
            <p className="text-sm text-slate-600 dark:text-slate-300">Memproses CSV...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <UploadCloud className="h-10 w-10 text-slate-500 transition-colors group-hover:text-sky-500 dark:text-slate-400" />
            <div className="space-y-1">
              <p className="text-base font-medium text-slate-900 dark:text-slate-100">
                Drag & drop file CSV di sini
              </p>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                atau klik untuk memilih file dari perangkat
              </p>
            </div>
          </div>
        )}
      </div>
      {error ? (
        <p className="mt-3 text-sm text-rose-500" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
