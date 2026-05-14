"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import type { ReactElement, ChangeEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ShieldCheck,
  X,
  ChevronDown,
  Lock,
  Cpu,
  MessageSquareText,
  Wand2,
  CheckSquare,
} from "lucide-react";
import {
  useSurveyStore,
  type ColumnCategory,
  type ColumnClassification,
} from "../../store/useSurveyStore";
import { predictColumnClassification } from "../../lib/privacyUtils";
import { cn } from "../../lib/utils";

// ─── Category metadata ────────────────────────────────────────────────────────

interface CategoryMeta {
  label: string;
  description: string;
  color: string;
  bg: string;
  border: string;
  activeBg: string;      // button background when selected
  activeText: string;    // button text when selected
  icon: ReactElement;
}

const CATEGORY_META: Record<ColumnCategory, CategoryMeta> = {
  METRIC: {
    label: "METRIC",
    description: "Angka / skala — diproses lokal",
    color: "text-[#6CCFF6]",
    bg: "bg-[#6CCFF6]/10",
    border: "border-[#6CCFF6]/40",
    activeBg: "bg-[#6CCFF6]",
    activeText: "text-[#001011]",
    icon: <Cpu className="h-3.5 w-3.5" />,
  },
  IDENTITY: {
    label: "IDENTITY",
    description: "Demografi / kategori — diproses lokal",
    color: "text-violet-400",
    bg: "bg-violet-500/10",
    border: "border-violet-500/40",
    activeBg: "bg-violet-500",
    activeText: "text-white",
    icon: <Lock className="h-3.5 w-3.5" />,
  },
  OPINION: {
    label: "OPINION",
    description: "Teks bebas — dikirim ke AI",
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/40",
    activeBg: "bg-amber-500",
    activeText: "text-white",
    icon: <MessageSquareText className="h-3.5 w-3.5" />,
  },
};

const ALL_CATEGORIES: ColumnCategory[] = ["METRIC", "IDENTITY", "OPINION"];

// ─── Category Badge ───────────────────────────────────────────────────────────

function CategoryBadge({ category }: { category: ColumnCategory | undefined }): ReactElement {
  if (!category) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/5 bg-white/5 px-2.5 py-0.5 text-xs font-medium text-[#8B8D98]">
        Belum dipilih
      </span>
    );
  }
  const meta = CATEGORY_META[category];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        meta.bg,
        meta.border,
        meta.color,
      )}
    >
      {meta.icon}
      {meta.label}
    </span>
  );
}

// ─── Column Row ───────────────────────────────────────────────────────────────

interface ColumnRowProps {
  column: string;
  selected: ColumnCategory | undefined;
  isChecked: boolean;
  isPredicted: boolean;
  onToggleCheck: () => void;
  onChange: (category: ColumnCategory) => void;
}

function ColumnRow({
  column,
  selected,
  isChecked,
  isPredicted,
  onToggleCheck,
  onChange,
}: ColumnRowProps): ReactElement {
  return (
    <div
      className={cn(
        "group flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors",
        isChecked
          ? "border-[#6CCFF6]/40 bg-[#6CCFF6]/5"
          : selected
            ? "border-white/5 bg-transparent"
            : "border-dashed border-white/5 bg-transparent",
      )}
    >
      {/* Checkbox */}
      <input
        type="checkbox"
        checked={isChecked}
        onChange={onToggleCheck}
        aria-label={`Pilih kolom ${column}`}
        className="h-4 w-4 shrink-0 cursor-pointer accent-sky-500 rounded"
      />

      {/* Column name */}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate font-mono text-sm font-medium text-[#F2F3F5]">{column}</p>
          {isPredicted && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#6CCFF6]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#6CCFF6]">
              <Wand2 className="h-2.5 w-2.5" />
              auto
            </span>
          )}
        </div>
        {selected && (
          <p className="mt-0.5 text-xs text-[#8B8D98]">{CATEGORY_META[selected].description}</p>
        )}
      </div>

      {/* Category badge */}
      <CategoryBadge category={selected} />

      {/* Dropdown */}
      <div className="relative shrink-0">
        <select
          value={selected ?? ""}
          onChange={(e: ChangeEvent<HTMLSelectElement>) => {
            if (e.target.value) onChange(e.target.value as ColumnCategory);
          }}
          className={cn(
            "appearance-none cursor-pointer rounded-xl border py-1.5 pl-3 pr-8 text-xs font-medium transition-all",
            "bg-[#1E1F24] text-[#F2F3F5] outline-none",
            "focus:border-[#6CCFF6] focus:ring-1 focus:ring-[#6CCFF6]/40",
            selected
              ? "border-white/5 hover:border-white/10"
              : "border-amber-400/60 ring-1 ring-amber-400/30 hover:border-amber-400",
          )}
          aria-label={`Kategori untuk kolom ${column}`}
        >
          <option value="" disabled>
            Pilih kategori...
          </option>
          {ALL_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat} — {CATEGORY_META[cat].description}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8B8D98]" />
      </div>
    </div>
  );
}

// ─── Bulk Action Bar ──────────────────────────────────────────────────────────

interface BulkActionBarProps {
  selectedCount: number;
  onApply: (category: ColumnCategory) => void;
}

function BulkActionBar({ selectedCount, onApply }: BulkActionBarProps): ReactElement {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.18 }}
      className="flex flex-wrap items-center gap-2 rounded-xl border border-sky-500/20 bg-sky-500/5 px-4 py-2.5"
    >
      <div className="flex items-center gap-1.5 text-xs font-medium text-sky-400">
        <CheckSquare className="h-3.5 w-3.5" />
        <span>{selectedCount} kolom dipilih — Terapkan kategori:</span>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {ALL_CATEGORIES.map((cat) => {
          const meta = CATEGORY_META[cat];
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onApply(cat)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                "border hover:scale-105 active:scale-95",
                meta.bg,
                meta.border,
                meta.color,
                "hover:opacity-90",
              )}
            >
              {meta.icon}
              {meta.label}
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}

// ─── Progress bar ─────────────────────────────────────────────────────────────

function ProgressBar({ done, total }: { done: number; total: number }): ReactElement {
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs text-[#8B8D98]">
        <span>
          {done} / {total} kolom diklasifikasi
        </span>
        <span>{pct}%</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/5">
        <motion.div
          className="h-full rounded-full bg-[#6CCFF6]"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}

// ─── Main Modal ───────────────────────────────────────────────────────────────

export function ColumnMappingModal(): ReactElement | null {
  const headers = useSurveyStore((s) => s.headers);
  const rawData = useSurveyStore((s) => s.rawData);
  const isOpen = useSurveyStore((s) => s.isColumnMappingModalOpen);
  const setColumnClassification = useSurveyStore((s) => s.setColumnClassification);
  const setColumnMappingModalOpen = useSurveyStore((s) => s.setColumnMappingModalOpen);
  const setMappingConfirmed = useSurveyStore((s) => s.setMappingConfirmed);
  const existingClassification = useSurveyStore((s) => s.columnClassification);

  // ── Draft: local copy committed to store only on Save ────────────────────
  const [draft, setDraft] = useState<ColumnClassification>({});
  // Track which columns were auto-predicted (to show the "auto" badge)
  const [predictedColumns, setPredictedColumns] = useState<Set<string>>(new Set());
  // ── Checkbox selection set ────────────────────────────────────────────────
  const [checkedColumns, setCheckedColumns] = useState<Set<string>>(new Set());

  // Seed draft when modal opens: use prediction for fresh files, existing for re-configure.
  useEffect(() => {
    if (!isOpen) return;

    const hasExisting = Object.keys(existingClassification).length > 0;

    if (hasExisting) {
      // Re-configure: pre-fill from the already-confirmed classification.
      setDraft(existingClassification);
      setPredictedColumns(new Set());
    } else {
      // Fresh file: run heuristic prediction.
      const predicted = predictColumnClassification(rawData, headers);
      setDraft(predicted);
      setPredictedColumns(new Set(Object.keys(predicted)));
    }

    // Clear any leftover checkbox selections.
    setCheckedColumns(new Set());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // ── Per-column change ─────────────────────────────────────────────────────
  const handleChange = useCallback((column: string, category: ColumnCategory) => {
    setDraft((prev) => ({ ...prev, [column]: category }));
    // Once the user manually picks, clear the "auto" badge for that column.
    setPredictedColumns((prev) => {
      const next = new Set(prev);
      next.delete(column);
      return next;
    });
  }, []);

  // ── Checkbox logic ────────────────────────────────────────────────────────
  const toggleCheck = useCallback((column: string) => {
    setCheckedColumns((prev) => {
      const next = new Set(prev);
      if (next.has(column)) next.delete(column);
      else next.add(column);
      return next;
    });
  }, []);

  // tri-state for master checkbox: "all" | "some" | "none"
  const masterState: "all" | "some" | "none" = useMemo(() => {
    if (checkedColumns.size === 0) return "none";
    if (checkedColumns.size === headers.length) return "all";
    return "some";
  }, [checkedColumns, headers.length]);

  const toggleMaster = useCallback(() => {
    if (masterState === "all") {
      setCheckedColumns(new Set());
    } else {
      setCheckedColumns(new Set(headers));
    }
  }, [masterState, headers]);

  // ── Bulk apply ────────────────────────────────────────────────────────────
  const handleBulkApply = useCallback(
    (category: ColumnCategory) => {
      setDraft((prev) => {
        const next = { ...prev };
        checkedColumns.forEach((col) => {
          next[col] = category;
        });
        return next;
      });
      // Clear "auto" badge for manually overridden columns.
      setPredictedColumns((prev) => {
        const next = new Set(prev);
        checkedColumns.forEach((col) => next.delete(col));
        return next;
      });
      // Deselect after applying.
      setCheckedColumns(new Set());
    },
    [checkedColumns],
  );

  // ── Derived state ─────────────────────────────────────────────────────────
  const classifiedCount = headers.filter((h) => draft[h] !== undefined).length;
  const allClassified = classifiedCount === headers.length && headers.length > 0;
  const canClose = Object.keys(existingClassification).length > 0;

  // ── Save / Close ──────────────────────────────────────────────────────────
  const handleSave = (): void => {
    if (!allClassified) return;
    setColumnClassification(draft);
    setMappingConfirmed(true);
    setColumnMappingModalOpen(false);
  };

  const handleClose = (): void => {
    if (canClose) setColumnMappingModalOpen(false);
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm"
            onClick={canClose ? handleClose : undefined}
            aria-hidden="true"
          />

          {/* Modal panel */}
          <motion.div
            key="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="column-mapping-title"
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 24 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="fixed inset-x-4 top-1/2 z-50 mx-auto max-h-[90vh] w-full max-w-2xl -translate-y-1/2 overflow-hidden rounded-xl bg-[#161719] border border-white/5 shadow-2xl shadow-black/50"
          >
            {/* ── Header ── */}
            <div className="flex items-start justify-between gap-4 border-b border-white/5 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#6CCFF6]/10 ring-1 ring-[#6CCFF6]/30">
                  <ShieldCheck className="h-5 w-5 text-[#6CCFF6]" />
                </div>
                <div>
                  <h2 id="column-mapping-title" className="text-base font-semibold leading-none text-[#F2F3F5]">
                    Universal Column Mapper
                  </h2>
                  <p className="mt-1 text-xs text-[#8B8D98]">
                    Klasifikasikan setiap kolom untuk mengaktifkan arsitektur privacy-first.
                    {predictedColumns.size > 0 && (
                      <span className="ml-1.5 inline-flex items-center gap-1 text-amber-400/80">
                        <Wand2 className="h-3 w-3" />
                        {predictedColumns.size} kolom diprediksi otomatis
                      </span>
                    )}
                  </p>
                </div>
              </div>

              {canClose && (
                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Tutup modal"
                  className="rounded-lg p-1.5 text-[#8B8D98] transition-colors hover:bg-white/5 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* ── Legend ── */}
            <div className="flex flex-wrap gap-2 border-b border-white/5 px-6 py-3">
              {ALL_CATEGORIES.map((cat) => {
                const meta = CATEGORY_META[cat];
                return (
                  <span
                    key={cat}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
                      meta.bg,
                      meta.border,
                      meta.color,
                    )}
                  >
                    {meta.icon}
                    {meta.label}
                    <span className="font-normal text-[#8B8D98]">— {meta.description}</span>
                  </span>
                );
              })}
            </div>

            {/* ── Scrollable body ── */}
            <div className="max-h-[calc(90vh-268px)] overflow-y-auto overscroll-contain px-6 py-4">

              {/* Master checkbox row + column list header */}
              <div className="mb-2 flex items-center gap-3 rounded-lg px-3 py-1.5">
                <input
                  type="checkbox"
                  id="master-checkbox"
                  checked={masterState === "all"}
                  ref={(el) => {
                    if (el) el.indeterminate = masterState === "some";
                  }}
                  onChange={toggleMaster}
                  aria-label="Pilih semua kolom"
                  className="h-4 w-4 shrink-0 cursor-pointer accent-sky-500 rounded"
                />
                <label
                  htmlFor="master-checkbox"
                  className="cursor-pointer select-none text-xs font-medium text-[#8B8D98]"
                >
                  {masterState === "all"
                    ? "Batalkan semua pilihan"
                    : `Pilih semua ${headers.length} kolom`}
                </label>
                {checkedColumns.size > 0 && (
                  <span className="ml-auto text-xs text-sky-400">
                    {checkedColumns.size} dipilih
                  </span>
                )}
              </div>

              {/* Bulk action bar — appears when ≥1 column is checked */}
              <AnimatePresence>
                {checkedColumns.size > 0 && (
                  <div className="mb-3">
                    <BulkActionBar
                      selectedCount={checkedColumns.size}
                      onApply={handleBulkApply}
                    />
                  </div>
                )}
              </AnimatePresence>

              {/* Column rows */}
              <div className="space-y-2">
                {headers.map((header) => (
                  <ColumnRow
                    key={header}
                    column={header}
                    selected={draft[header]}
                    isChecked={checkedColumns.has(header)}
                    isPredicted={predictedColumns.has(header)}
                    onToggleCheck={() => toggleCheck(header)}
                    onChange={(cat) => handleChange(header, cat)}
                  />
                ))}
              </div>
            </div>

            {/* ── Footer ── */}
            <div className="border-t border-white/5 px-6 py-4">
              <ProgressBar done={classifiedCount} total={headers.length} />

              <div className="mt-4 flex items-center justify-between gap-4">
                <p className="text-xs text-[#8B8D98]">
                  {allClassified
                    ? "✓ Semua kolom telah diklasifikasi. Siap disimpan."
                    : `Sisa ${headers.length - classifiedCount} kolom belum memiliki kategori.`}
                </p>

                <button
                  type="button"
                  id="save-column-mapping-btn"
                  onClick={handleSave}
                  disabled={!allClassified}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-all duration-200",
                    allClassified
                      ? "bg-white/10 border border-white/5 text-[#F2F3F5] hover:bg-white/20"
                      : "cursor-not-allowed bg-white/5 text-[#8B8D98] border border-transparent",
                  )}
                  aria-disabled={!allClassified}
                >
                  <ShieldCheck className="h-4 w-4" />
                  Simpan Mapping
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
