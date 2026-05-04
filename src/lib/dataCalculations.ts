import type { RawRecord, VariableGroup } from "../store/useSurveyStore";

export interface GroupMeanResult {
  groupId: string;
  groupName: string;
  mean: number;
  validResponses: number;
}

export interface ScoreDistributionItem {
  score: 1 | 2 | 3 | 4 | 5;
  count: number;
}

export type GroupScoreDistribution = Record<string, ScoreDistributionItem[]>;

function toNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === "boolean") {
    return value ? 1 : 0;
  }
  if (typeof value === "string") {
    const normalized = value.trim().replace(",", ".");
    if (!normalized) return null;
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function clampLikertScore(value: number): 1 | 2 | 3 | 4 | 5 | null {
  const rounded = Math.round(value);
  if (rounded < 1 || rounded > 5) return null;
  return rounded as 1 | 2 | 3 | 4 | 5;
}

export function calculateTotalRespondents(rawData: RawRecord[]): number {
  return rawData.length;
}

export function calculateGroupMeans(
  rawData: RawRecord[],
  variableGroups: VariableGroup[],
): GroupMeanResult[] {
  return variableGroups.map((group) => {
    let sum = 0;
    let count = 0;

    rawData.forEach((row) => {
      group.columns.forEach((column) => {
        const numericValue = toNumber(row[column]);
        if (numericValue !== null) {
          sum += numericValue;
          count += 1;
        }
      });
    });

    return {
      groupId: group.id,
      groupName: group.name,
      mean: count > 0 ? Number((sum / count).toFixed(2)) : 0,
      validResponses: count,
    };
  });
}

export function calculateScoreDistribution(
  rawData: RawRecord[],
  columns?: string[],
): ScoreDistributionItem[] {
  const frequencies: Record<1 | 2 | 3 | 4 | 5, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };

  rawData.forEach((row) => {
    const targetColumns = columns && columns.length > 0 ? columns : Object.keys(row);
    targetColumns.forEach((column) => {
      const numericValue = toNumber(row[column]);
      if (numericValue === null) return;
      const score = clampLikertScore(numericValue);
      if (score !== null) {
        frequencies[score] += 1;
      }
    });
  });

  return [1, 2, 3, 4, 5].map((score) => ({
    score: score as 1 | 2 | 3 | 4 | 5,
    count: frequencies[score as 1 | 2 | 3 | 4 | 5],
  }));
}

export function calculateScoreDistributionByGroup(
  rawData: RawRecord[],
  variableGroups: VariableGroup[],
): GroupScoreDistribution {
  return variableGroups.reduce<GroupScoreDistribution>((acc, group) => {
    acc[group.id] = calculateScoreDistribution(rawData, group.columns);
    return acc;
  }, {});
}
