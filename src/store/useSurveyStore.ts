import { create } from "zustand";

export type RawRecord = Record<string, string | number | boolean | null>;

/**
 * Privacy-first column classification categories:
 * - METRIC   : Numeric / scale data → processed locally.
 * - IDENTITY : Demographic / categorical data → processed locally.
 * - OPINION  : Free-text review / open-ended → eligible for AI processing.
 */
export type ColumnCategory = "METRIC" | "IDENTITY" | "OPINION";

/**
 * A mapping from every CSV header to its assigned ColumnCategory.
 * All keys are column names (strings); values are one of the three categories above.
 */
export type ColumnClassification = Record<string, ColumnCategory>;

export interface VariableGroup {
  id: string;
  name: string;
  columns: string[];
  description?: string;
}

export interface SurveyState {
  rawData: RawRecord[];
  headers: string[];
  fileName: string;
  variableGroups: VariableGroup[];
  mappingConfirmed: boolean;

  /** Privacy-first: per-column category chosen by the user in the mapping modal. */
  columnClassification: ColumnClassification;
  /** Controls visibility of the Universal Mapping Modal. */
  isColumnMappingModalOpen: boolean;

  setRawData: (data: RawRecord[]) => void;
  setHeaders: (headers: string[]) => void;
  setFileName: (name: string) => void;
  setVariableGroups: (groups: VariableGroup[]) => void;
  setMappingConfirmed: (value: boolean) => void;
  addVariableGroup: (group: VariableGroup) => void;
  updateVariableGroup: (groupId: string, updates: Partial<VariableGroup>) => void;
  removeVariableGroup: (groupId: string) => void;
  resetSurveyState: () => void;

  /** Overwrite the entire classification map at once (called by the modal on Save). */
  setColumnClassification: (classification: ColumnClassification) => void;
  /** Update a single column's category without touching the rest of the map. */
  setColumnCategory: (column: string, category: ColumnCategory) => void;
  /** Open or close the Universal Mapping Modal. */
  setColumnMappingModalOpen: (open: boolean) => void;
}

const initialState = {
  rawData: [] as RawRecord[],
  headers: [] as string[],
  fileName: "",
  variableGroups: [] as VariableGroup[],
  mappingConfirmed: false,
  columnClassification: {} as ColumnClassification,
  isColumnMappingModalOpen: false,
};

export const useSurveyStore = create<SurveyState>((set) => ({
  ...initialState,
  setRawData: (data) => set({ rawData: data }),
  setHeaders: (headers) => set({ headers }),
  setFileName: (name) => set({ fileName: name }),
  setVariableGroups: (groups) => set({ variableGroups: groups }),
  setMappingConfirmed: (value) => set({ mappingConfirmed: value }),
  addVariableGroup: (group) =>
    set((state) => ({
      variableGroups: [...state.variableGroups, group],
    })),
  updateVariableGroup: (groupId, updates) =>
    set((state) => ({
      variableGroups: state.variableGroups.map((group) =>
        group.id === groupId ? { ...group, ...updates } : group,
      ),
    })),
  removeVariableGroup: (groupId) =>
    set((state) => ({
      variableGroups: state.variableGroups.filter((group) => group.id !== groupId),
    })),
  resetSurveyState: () => set(initialState),

  setColumnClassification: (classification) => set({ columnClassification: classification }),
  setColumnCategory: (column, category) =>
    set((state) => ({
      columnClassification: { ...state.columnClassification, [column]: category },
    })),
  setColumnMappingModalOpen: (open) => set({ isColumnMappingModalOpen: open }),
}));
