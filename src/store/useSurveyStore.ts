import { create } from "zustand";

export type RawRecord = Record<string, string | number | boolean | null>;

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
  setRawData: (data: RawRecord[]) => void;
  setHeaders: (headers: string[]) => void;
  setFileName: (name: string) => void;
  setVariableGroups: (groups: VariableGroup[]) => void;
  setMappingConfirmed: (value: boolean) => void;
  addVariableGroup: (group: VariableGroup) => void;
  updateVariableGroup: (groupId: string, updates: Partial<VariableGroup>) => void;
  removeVariableGroup: (groupId: string) => void;
  resetSurveyState: () => void;
}

const initialState = {
  rawData: [] as RawRecord[],
  headers: [] as string[],
  fileName: "",
  variableGroups: [] as VariableGroup[],
  mappingConfirmed: false,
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
}));
