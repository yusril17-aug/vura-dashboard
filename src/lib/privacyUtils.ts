import type { RawRecord, ColumnClassification } from "../store/useSurveyStore";

/**
 * Extracts ONLY the free-text opinion strings from raw CSV data.
 *
 * Privacy contract:
 *  - Columns classified as 'METRIC'   → STRICTLY ignored.
 *  - Columns classified as 'IDENTITY' → STRICTLY ignored.
 *  - Columns classified as 'OPINION'  → included as plain strings.
 *
 * The resulting array contains one string per non-empty cell found in any
 * OPINION column, across all rows. This payload is the only data that
 * should ever leave the client for AI processing.
 *
 * @param rawData        - The parsed CSV rows from PapaParse.
 * @param columnMapping  - The per-column category map from the store.
 * @returns              Array of opinion text strings (empty strings excluded).
 */
export function extractOpinionPayload(
  rawData: RawRecord[],
  columnMapping: ColumnClassification,
): string[] {
  // Identify which columns are classified as OPINION.
  const opinionColumns = Object.entries(columnMapping)
    .filter(([, category]) => category === "OPINION")
    .map(([column]) => column);

  // Short-circuit if there are no opinion columns – nothing to send.
  if (opinionColumns.length === 0) {
    return [];
  }

  const payload: string[] = [];

  for (const row of rawData) {
    for (const column of opinionColumns) {
      const value = row[column];

      // Skip nulls and non-string-convertible values.
      if (value === null || value === undefined) continue;

      const text = String(value).trim();

      // Skip empty strings.
      if (text.length === 0) continue;

      payload.push(text);
    }
  }

  return payload;
}

/**
 * Heuristic auto-prediction of column categories based on the first data row.
 *
 * Rules (in priority order):
 *  1. Value is a number (or boolean coerced to a number) → 'METRIC'
 *  2. Value is a string with length > 40 characters      → 'OPINION'
 *  3. Value is a short string or null/undefined          → 'IDENTITY'
 *
 * @param rawData  - The full parsed CSV rows (only the first row is sampled).
 * @param headers  - The ordered list of CSV column headers.
 * @returns        A ColumnClassification map pre-filled for every header.
 */
export function predictColumnClassification(
  rawData: RawRecord[],
  headers: string[],
): ColumnClassification {
  // If there is no data at all, default everything to IDENTITY.
  const firstRow = rawData.length > 0 ? rawData[0] : null;

  const classification: ColumnClassification = {};

  for (const header of headers) {
    const value = firstRow ? firstRow[header] : null;

    if (value === null || value === undefined || value === "") {
      // No sample value available – safest default is IDENTITY (local only).
      classification[header] = "IDENTITY";
    } else if (typeof value === "number" || typeof value === "boolean") {
      classification[header] = "METRIC";
    } else if (typeof value === "string") {
      classification[header] = value.trim().length > 40 ? "OPINION" : "IDENTITY";
    } else {
      classification[header] = "IDENTITY";
    }
  }

  return classification;
}
