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
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function VariableMapper(): ReactElement | null {
  const rawData = useSurveyStore((state) => state.rawData);
  const headers = useSurveyStore((state) => state.headers);
  const setVariableGroups = useSurveyStore((state) => state.setVariableGroups);
  const setMappingConfirmed = useSurveyStore((state) => state.setMappingConfirmed);

  const [groupName, setGroupName] = useState("");
  const [selectedColumns, setSelectedColumns] = useState<string[]>([]);
  const [draftGroups, setDraftGroups] = useState<DraftGroup[]>([]);

  const isReady = rawData.length > 0 && headers.length > 0;
  const canAddGroup = groupName.trim().length > 0 && selectedColumns.length > 0;
  const canConfirm = draftGroups.length > 0;

  const sortedHeaders = useMemo(() => [...headers].sort((a, b) => a.localeCompare(b)), [headers]);

  if (!isReady) {
    return null;
  }

  const toggleColumn = (column: string): void => {
    setSelectedColumns((prev) =>
      prev.includes(column) ? prev.filter((item) => item !== column) : [...prev, column],
    );
  };

  const addGroup = (): void => {
    if (!canAddGroup) return;
    const group: DraftGroup = {
      id: createId(),
      name: groupName.trim(),
      columns: selectedColumns,
    };
    setDraftGroups((prev) => [...prev, group]);
    setGroupName("");
    setSelectedColumns([]);
  };

  const removeGroup = (groupId: string): void => {
    setDraftGroups((prev) => prev.filter((group) => group.id !== groupId));
  };

  const confirmMapping = (): void => {
    const mappedGroups: VariableGroup[] = draftGroups.map((group) => ({
      id: group.id,
      name: group.name,
      columns: group.columns,
    }));
    setVariableGroups(mappedGroups);
    setMappingConfirmed(true);
  };

  return (
    <Card className="mx-auto w-full max-w-5xl">
      <CardHeader>
        <CardTitle>Custom Variable Grouping</CardTitle>
        <CardDescription>
          Buat kategori variabel dinamis untuk analisis dashboard VURA.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-200" htmlFor="group-name">
            Nama Grup Baru
          </label>
          <div className="flex gap-3">
            <Input
              id="group-name"
              value={groupName}
              onChange={(event) => setGroupName(event.target.value)}
              placeholder="Contoh: Kepuasan Layanan"
            />
            <Button onClick={addGroup} disabled={!canAddGroup} className="gap-2">
              <Plus className="h-4 w-4" />
              Buat Grup
            </Button>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">Pilih Header untuk Grup</p>
          <div className="flex flex-wrap gap-2">
            {sortedHeaders.map((header) => {
              const selected = selectedColumns.includes(header);
              return (
                <button
                  key={header}
                  type="button"
                  onClick={() => toggleColumn(header)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                    selected
                      ? "border-sky-500 bg-sky-500 text-white"
                      : "border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700",
                  )}
                >
                  {header}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">Grup Tersimpan</p>
          <div className="space-y-3">
            {draftGroups.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Belum ada grup. Buat minimal satu grup untuk melanjutkan.
              </p>
            ) : (
              draftGroups.map((group) => (
                <div
                  key={group.id}
                  className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                >
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <p className="font-medium text-slate-900 dark:text-slate-100">{group.name}</p>
                    <Button variant="ghost" onClick={() => removeGroup(group.id)} className="h-8 px-2">
                      <Trash2 className="h-4 w-4 text-rose-500" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {group.columns.map((column) => (
                      <Badge key={`${group.id}-${column}`}>{column}</Badge>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="flex justify-end">
          <Button onClick={confirmMapping} disabled={!canConfirm}>
            Konfirmasi Mapping
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
