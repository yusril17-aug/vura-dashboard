"use client";

import { useState, useMemo, useCallback } from "react";
import type { ReactElement, ChangeEvent } from "react";
import { Plus, Trash2, Layers, Info } from "lucide-react";
import { useSurveyStore, type VariableGroup } from "../../store/useSurveyStore";
import { cn } from "../../lib/utils";

function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function VariableGrouper(): ReactElement {
  const rawData              = useSurveyStore((s) => s.rawData);
  const columnClassification = useSurveyStore((s) => s.columnClassification);
  const variableGroups       = useSurveyStore((s) => s.variableGroups);
  const addVariableGroup     = useSurveyStore((s) => s.addVariableGroup);
  const removeVariableGroup  = useSurveyStore((s) => s.removeVariableGroup);

  const [groupName, setGroupName]         = useState("");
  const [selectedColumns, setSelectedColumns] = useState<string[]>([]);

  const metricColumns = useMemo(
    () =>
      Object.entries(columnClassification)
        .filter(([, cat]) => cat === "METRIC")
        .map(([col]) => col)
        .sort((a, b) => a.localeCompare(b)),
    [columnClassification],
  );

  const canCreate = groupName.trim().length > 0 && selectedColumns.length > 0 && rawData.length > 0;

  const toggleColumn = useCallback((column: string) => {
    setSelectedColumns((prev) =>
      prev.includes(column) ? prev.filter((c) => c !== column) : [...prev, column],
    );
  }, []);

  const handleCreate = (): void => {
    if (!canCreate) return;
    addVariableGroup({ id: createId(), name: groupName.trim(), columns: selectedColumns });
    setGroupName("");
    setSelectedColumns([]);
  };

  return (
    <div className="p-5">
      {/* Header */}
      <div className="mb-5 flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#6CCFF6]/10 ring-1 ring-[#6CCFF6]/30">
          <Layers className="h-4 w-4 text-[#6CCFF6]" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-[#F2F3F5]">Variable Grouper</h3>
          <p className="text-sm text-[#8B8D98]">
            Kelompokkan kolom&nbsp;
            <span className="font-medium text-[#6CCFF6]">METRIC</span> menjadi grup analisis
            untuk ditampilkan di Radar Chart.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* ── Left: Group Builder ── */}
        <div className="space-y-4">
          {/* Group name */}
          <div className="space-y-1.5">
            <label htmlFor="vg-group-name" className="text-xs font-medium text-[#8B8D98]">
              Nama Grup
            </label>
            <div className="flex gap-2">
              <input
                id="vg-group-name"
                type="text"
                value={groupName}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setGroupName(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") handleCreate(); }}
                placeholder='Contoh: "Kualitas Layanan"'
                className="flex-1 rounded-md bg-white/5 border border-white/5 px-3 py-2 text-sm text-[#F2F3F5] outline-none transition-colors placeholder:text-[#8B8D98] focus:border-[#6CCFF6] focus:ring-1 focus:ring-[#6CCFF6]/20"
              />
              <button
                type="button"
                id="vg-create-group-btn"
                onClick={handleCreate}
                disabled={!canCreate}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-md px-4 py-2 text-sm font-semibold transition-all",
                  canCreate
                    ? "bg-white/10 border border-white/5 text-[#F2F3F5] hover:bg-white/20"
                    : "cursor-not-allowed bg-white/5 text-[#8B8D98] border border-transparent",
                )}
                aria-disabled={!canCreate}
              >
                <Plus className="h-4 w-4" />
                Buat Grup
              </button>
            </div>
          </div>

          {/* Pill toggles */}
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#8B8D98]">
              Pilih Kolom METRIC
              <span className="ml-1.5 text-[#8B8D98]/60">({metricColumns.length} tersedia)</span>
            </p>

            {metricColumns.length === 0 ? (
              <div className="flex items-start gap-2 rounded-lg border border-dashed border-white/5 bg-transparent p-4">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#8B8D98]" />
                <p className="text-sm text-[#8B8D98]">
                  Tidak ada kolom bertipe{" "}
                  <span className="font-medium text-[#6CCFF6]">METRIC</span>.
                  Buka kembali Column Mapper untuk mengklasifikasikan kolom numerik Anda.
                </p>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {metricColumns.map((col) => {
                  const active = selectedColumns.includes(col);
                  return (
                    <button
                      key={col}
                      type="button"
                      onClick={() => toggleColumn(col)}
                      aria-pressed={active}
                      className={cn(
                        "rounded-md px-3 py-1 font-mono text-sm font-medium transition-all duration-150 select-none",
                        active
                          ? "border border-[#6CCFF6]/30 bg-[#6CCFF6]/10 text-[#6CCFF6]"
                          : "border border-white/5 bg-transparent hover:bg-white/5 text-[#8B8D98]",
                      )}
                    >
                      {col}
                    </button>
                  );
                })}
              </div>
            )}

            {selectedColumns.length > 0 && (
              <p className="text-xs text-[#6CCFF6]">{selectedColumns.length} kolom dipilih</p>
            )}
          </div>
        </div>

        {/* ── Right: Created Groups ── */}
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#8B8D98]">
            Grup Tersimpan
            <span className="ml-1.5 text-[#8B8D98]/60">({variableGroups.length} grup)</span>
          </p>

          {variableGroups.length === 0 ? (
            <div className="flex h-full min-h-[120px] items-center justify-center rounded-lg border border-dashed border-white/5 bg-transparent text-center">
              <p className="text-sm text-[#8B8D98]">
                Belum ada grup. Buat minimal satu grup untuk mengaktifkan Radar Chart.
              </p>
            </div>
          ) : (
            <div className="max-h-64 space-y-2 overflow-y-auto overscroll-contain pr-0.5">
              {variableGroups.map((group) => (
                <GroupCard key={group.id} group={group} onRemove={() => removeVariableGroup(group.id)} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── GroupCard ────────────────────────────────────────────────────────────────

interface GroupCardProps { group: VariableGroup; onRemove: () => void; }

function GroupCard({ group, onRemove }: GroupCardProps): ReactElement {
  return (
    <div className="rounded-lg bg-transparent border border-white/5 p-3 text-[#F2F3F5]">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="truncate text-sm font-semibold text-[#F2F3F5]">{group.name}</p>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Hapus grup ${group.name}`}
          className="shrink-0 rounded-md p-1.5 text-[#8B8D98] transition-colors hover:bg-white/5 hover:text-red-400"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {group.columns.map((col) => (
          <span
            key={col}
            className="inline-block rounded-md border border-[#6CCFF6]/20 bg-[#6CCFF6]/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#6CCFF6]"
          >
            {col}
          </span>
        ))}
      </div>
    </div>
  );
}
