"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import type { ReactElement } from "react";
import { useSurveyStore } from "../../store/useSurveyStore";
import { Button } from "../ui/button";

const ROWS_PER_PAGE = 50;

export function RawDataTable(): ReactElement {
  const headers = useSurveyStore((state) => state.headers);
  const rawData = useSurveyStore((state) => state.rawData);
  const [page, setPage] = useState(1);

  const totalRows = rawData.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / ROWS_PER_PAGE));
  const startIndex = (page - 1) * ROWS_PER_PAGE;
  const endIndex = Math.min(totalRows, startIndex + ROWS_PER_PAGE);

  const pageRows = useMemo(
    () => rawData.slice(startIndex, startIndex + ROWS_PER_PAGE),
    [rawData, startIndex],
  );

  const goPrev = (): void => setPage((prev) => Math.max(1, prev - 1));
  const goNext = (): void => setPage((prev) => Math.min(totalPages, prev + 1));

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-5 shadow-sm backdrop-blur dark:border-slate-800/80 dark:bg-slate-900/70">
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Raw Data Preview</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Menampilkan baris {totalRows === 0 ? 0 : startIndex + 1}-{endIndex} dari {totalRows}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="h-9 px-3" onClick={goPrev} disabled={page === 1}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm text-slate-600 dark:text-slate-300">
            Page {page}/{totalPages}
          </span>
          <Button variant="outline" className="h-9 px-3" onClick={goNext} disabled={page === totalPages}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="max-h-[400px] overflow-auto rounded-xl border border-slate-200 dark:border-slate-800">
        <table className="w-full min-w-[720px] border-collapse text-sm">
          <thead className="sticky top-0 z-10 bg-slate-100 dark:bg-slate-800">
            <tr>
              {headers.map((header) => (
                <th
                  key={header}
                  className="whitespace-nowrap border-b border-slate-200 px-3 py-2 text-left font-medium text-slate-700 dark:border-slate-700 dark:text-slate-200"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageRows.length === 0 ? (
              <tr>
                <td
                  colSpan={Math.max(headers.length, 1)}
                  className="px-3 py-10 text-center text-slate-500 dark:text-slate-400"
                >
                  Data tidak tersedia.
                </td>
              </tr>
            ) : (
              pageRows.map((row, rowIndex) => (
                <tr
                  key={`${startIndex + rowIndex}`}
                  className="odd:bg-white even:bg-slate-50 dark:odd:bg-slate-900/40 dark:even:bg-slate-800/40"
                >
                  {headers.map((header) => (
                    <td
                      key={`${startIndex + rowIndex}-${header}`}
                      className="whitespace-nowrap border-b border-slate-100 px-3 py-2 text-slate-700 dark:border-slate-800 dark:text-slate-300"
                    >
                      {row[header] === null || row[header] === undefined || row[header] === ""
                        ? "-"
                        : String(row[header])}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
