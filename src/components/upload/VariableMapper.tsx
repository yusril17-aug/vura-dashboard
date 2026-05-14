"use client";

import { useMemo, useState } from "react";
import type { ReactElement } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useSurveyStore, type VariableGroup } from "../../store/useSurveyStore";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Input } from "../ui/input";
import { cn } from "../../lib/utils";

interface DraftGroup {
  id: string;
  name: string;
  columns: string[];
}

function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function VariableMapper(): ReactElement | null {
  const rawData          = useSurveyStore((s) => s.rawData);
  const headers          = useSurveyStore((s) => s.headers);
  const setVariableGroups   = useSurveyStore((s) => s.setVariableGroups);
  const setMappingConfirmed = useSurveyStore((s) => s.setMappingConfirmed);

  const [groupName, setGroupName]         = useState("");
  const [selectedColumns, setSelectedColumns] = useState<string[]>([]);
  const [draftGroups, setDraftGroups]     = useState<DraftGroup[]>([]);

  const isReady    = rawData.length > 0 && headers.length > 0;
  const canAddGroup = groupName.trim().length > 0 && selectedColumns.length > 0;
  const canConfirm  = draftGroups.length > 0;

  const sortedHeaders = useMemo(() => [...headers].sort((a, b) => a.localeCompare(b)), [headers]);

  if (!isReady) return null;

  const toggleColumn = (col: string): void => {
    setSelectedColumns((prev) => prev.includes(col) ? prev.filter((c) => c !== col) : [...prev, col]);
  };

  const addGroup = (): void => {
    if (!canAddGroup) return;
    setDraftGroups((prev) => [...prev, { id: createId(), name: groupName.trim(), columns: selectedColumns }]);
    setGroupName("");
    setSelectedColumns([]);
  };

  const removeGroup = (id: string): void => setDraftGroups((prev) => prev.filter((g) => g.id !== id));

  const confirmMapping = (): void => {
    const mapped: VariableGroup[] = draftGroups.map((g) => ({ id: g.id, name: g.name, columns: g.columns }));
    setVariableGroups(mapped);
    setMappingConfirmed(true);
  };

  return (
    <Card className="mx-auto w-full max-w-5xl">
      <CardHeader>
        <CardTitle>Custom Variable Grouping</CardTitle>
        <CardDescription>Buat kategori variabel dinamis untuk analisis dashboard VURA.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">

        {/* Group name input */}
        <div className="space-y-3">
          <label className="text-sm font-medium text-[#001011]" htmlFor="group-name">
            Nama Grup Baru
          </label>
          <div className="flex gap-3">
            <Input id="group-name" value={groupName} onChange={(e) => setGroupName(e.target.value)} placeholder="Contoh: Kepuasan Layanan" />
            <Button onClick={addGroup} disabled={!canAddGroup} className="gap-2">
              <Plus className="h-4 w-4" />
              Buat Grup
            </Button>
          </div>
        </div>

        {/* Column pill toggles */}
        <div className="space-y-3">
          <p className="text-sm font-medium text-[#001011]">Pilih Header untuk Grup</p>
          <div className="flex flex-wrap gap-2">
            {sortedHeaders.map((header) => {
              const active = selectedColumns.includes(header);
              return (
                <button
                  key={header}
                  type="button"
                  onClick={() => toggleColumn(header)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                    active
                      ? "border-[#6CCFF6] bg-[#6CCFF6] text-[#001011]"
                      : "border-slate-200 bg-slate-50 text-[#757780] hover:border-[#6CCFF6]/50 hover:text-[#001011]",
                  )}
                >
                  {header}
                </button>
              );
            })}
          </div>
        </div>

        {/* Saved groups list */}
        <div className="space-y-3">
          <p className="text-sm font-medium text-[#001011]">Grup Tersimpan</p>
          <div className="space-y-3">
            {draftGroups.length === 0 ? (
              <p className="text-sm text-[#757780]">Belum ada grup. Buat minimal satu grup untuk melanjutkan.</p>
            ) : (
              draftGroups.map((group) => (
                <div key={group.id} className="overflow-hidden rounded-2xl bg-slate-50 p-4 shadow-[0_2px_8px_rgba(0,16,17,0.04)]">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <p className="font-medium text-[#001011]">{group.name}</p>
                    <Button variant="ghost" onClick={() => removeGroup(group.id)} className="h-8 px-2">
                      <Trash2 className="h-4 w-4 text-rose-400" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {group.columns.map((col) => <Badge key={`${group.id}-${col}`}>{col}</Badge>)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Confirm */}
        <div className="flex justify-end">
          <Button onClick={confirmMapping} disabled={!canConfirm}>Konfirmasi Mapping</Button>
        </div>
      </CardContent>
    </Card>
  );
}
