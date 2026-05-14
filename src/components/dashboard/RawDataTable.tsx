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

  const totalRows   = rawData.length;
  const totalPages  = Math.max(1, Math.ceil(totalRows / ROWS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const startIndex  = (currentPage - 1) * ROWS_PER_PAGE;
  const endIndex    = Math.min(totalRows, startIndex + ROWS_PER_PAGE);

  const pageRows = useMemo(
    () => rawData.slice(startIndex, startIndex + ROWS_PER_PAGE),
    [rawData, startIndex],
  );

  const goPrev = (): void => setPage((prev) => Math.max(1, Math.min(prev, totalPages) - 1));
  const goNext = (): void => setPage((prev) => Math.min(totalPages, Math.min(prev, totalPages) + 1));

  return (
    <div className="p-5">
      {/* Header row */}
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="text-base font-semibold text-[#F2F3F5]">Raw Data Preview</h3>
          <p className="text-sm text-[#8B8D98]">
            Menampilkan baris {totalRows === 0 ? 0 : startIndex + 1}–{endIndex} dari {totalRows}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="h-9 px-3" onClick={goPrev} disabled={currentPage === 1}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm text-[#8B8D98]">Page {currentPage}/{totalPages}</span>
          <Button variant="outline" className="h-9 px-3" onClick={goNext} disabled={currentPage === totalPages}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Table */}
      <div
        data-export-expand="true"
        className="max-h-[400px] overflow-auto rounded-lg border border-white/5"
      >
        <table className="w-full min-w-[720px] border-collapse text-sm">
          <thead className="sticky top-0 z-10 bg-[#161719] border-b border-white/5">
            <tr>
              {headers.map((header) => (
                <th
                  key={header}
                  className="whitespace-nowrap border-b border-white/5 px-3 py-2 text-left font-medium text-[#F2F3F5]"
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
                  className="px-3 py-10 text-center text-[#8B8D98]"
                >
                  Data tidak tersedia.
                </td>
              </tr>
            ) : (
              pageRows.map((row, rowIndex) => (
                <tr
                  key={`${startIndex + rowIndex}`}
                  className="odd:bg-transparent even:bg-white/5 hover:bg-white/10"
                >
                  {headers.map((header) => (
                    <td
                      key={`${startIndex + rowIndex}-${header}`}
                      className="whitespace-nowrap border-b border-white/5 px-3 py-2 text-[#8B8D98]"
                    >
                      {row[header] === null || row[header] === undefined || row[header] === ""
                        ? "–"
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
