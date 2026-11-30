import type {
  ColumnInfo,
  ColumnInspection,
  ColumnMapping,
  DatasetPreview,
} from "../types/dataset";
import type { MissingValuesSummary, QualityReport } from "../types/qualityReport";

export interface ParsedCsv {
  headers: string[];
  rows: string[][];
}

export function parseCsv(text: string): ParsedCsv {
  const normalized = text.replace(/^\uFEFF/, "");
  const rawLines = normalized.split(/\r?\n/);
  const nonEmpty = rawLines.filter((line) => line.trim() !== "");
  if (nonEmpty.length === 0) {
    return { headers: [], rows: [] };
  }
  const headers = splitLine(nonEmpty[0]).map((cell) => cell.trim());
  const rows: string[][] = [];
  for (let i = 1; i < nonEmpty.length; i += 1) {
    const cells = splitLine(nonEmpty[i]);
    const padded = cells.slice(0, headers.length);
    while (padded.length < headers.length) {
      padded.push("");
    }
    rows.push(padded);
  }
  return { headers, rows };
}

function splitLine(line: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      cells.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  cells.push(current);
  return cells;
}

export function parseTimestamp(value: string): Date | null {
  const text = (value ?? "").trim();
  if (text === "") {
    return null;
  }
  const normalized = text.endsWith("Z") ? text : `${text}Z`;
  const date = new Date(normalized);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function parseNumeric(value: string): number | null {
  const text = (value ?? "").trim();
  if (text === "") {
    return null;
  }
  const parsed = Number(text);
  return Number.isFinite(parsed) ? parsed : null;
}

function columnValues(parsed: ParsedCsv, index: number): string[] {
  return parsed.rows.map((row) => row[index] ?? "");
}

function inferType(values: string[]): string {
  const nonEmpty = values.filter((value) => value.trim() !== "");
  if (nonEmpty.length === 0) {
    return "empty";
  }
  if (nonEmpty.every((value) => parseTimestamp(value) !== null)) {
    return "timestamp";
  }
  if (nonEmpty.every((value) => parseNumeric(value) !== null)) {
    return "numeric";
  }
  const lowered = new Set(nonEmpty.map((value) => value.trim().toLowerCase()));
  const booleanish = ["true", "false", "0", "1", "yes", "no"];
  if ([...lowered].every((value) => booleanish.includes(value))) {
    return "boolean";
  }
  return "string";
}

export function inspectColumns(parsed: ParsedCsv, sampleSize = 5): ColumnInspection {
  const columns: ColumnInfo[] = parsed.headers.map((name, index) => {
    const values = columnValues(parsed, index);
    const nonEmpty = values.filter((value) => value.trim() !== "");
    return {
      name,
      index,
      inferred_type: inferType(values),
      sample: nonEmpty.slice(0, sampleSize),
      missing: values.length - nonEmpty.length,
    };
  });
  return {
    column_count: parsed.headers.length,
    row_count: parsed.rows.length,
    columns,
  };
}

const TIMESTAMP_ALIASES = ["timestamp", "date", "datetime", "time", "ds"];
const TARGET_ALIASES = ["target", "value", "y", "load", "demand", "usage", "consumption"];
const FEATURE_EXCLUDE = new Set(["id", "index"]);

export function inferMapping(parsed: ParsedCsv): ColumnMapping {
  const timestamp =
    parsed.headers.find((header) => TIMESTAMP_ALIASES.includes(header.toLowerCase())) ??
    parsed.headers.find((_, index) => {
      const values = columnValues(parsed, index).filter((value) => value.trim() !== "");
      return values.length > 0 && values.every((value) => parseTimestamp(value) !== null);
    }) ??
    parsed.headers[0];

  const target =
    parsed.headers.find(
      (header) =>
        TARGET_ALIASES.includes(header.toLowerCase()) && header !== timestamp
    ) ??
    parsed.headers.find((header, index) => {
      if (header === timestamp || FEATURE_EXCLUDE.has(header.toLowerCase())) {
        return false;
      }
      const values = columnValues(parsed, index).filter((value) => value.trim() !== "");
      return values.length > 0 && values.every((value) => parseNumeric(value) !== null);
    }) ??
    parsed.headers.find((header) => header !== timestamp) ??
    "";

  const features = parsed.headers.filter(
    (header) =>
      header !== timestamp && header !== target && !FEATURE_EXCLUDE.has(header.toLowerCase())
  );

  return { timestamp, target, features };
}

export function validateMapping(mapping: ColumnMapping, parsed: ParsedCsv): string[] {
  const errors: string[] = [];
  const known = new Set(parsed.headers);

  if (!mapping.timestamp) {
    errors.push("Select a timestamp column");
  } else if (!known.has(mapping.timestamp)) {
    errors.push(`Unknown timestamp column: ${mapping.timestamp}`);
  }

  if (!mapping.target) {
    errors.push("Select a target column");
  } else if (!known.has(mapping.target)) {
    errors.push(`Unknown target column: ${mapping.target}`);
  }

  if (mapping.timestamp && mapping.timestamp === mapping.target) {
    errors.push("Timestamp and target columns must differ");
  }

  const uniqueFeatures = new Set(mapping.features);
  if (uniqueFeatures.size !== mapping.features.length) {
    errors.push("Feature columns must be unique");
  }
  for (const feature of mapping.features) {
    if (!known.has(feature)) {
      errors.push(`Unknown feature column: ${feature}`);
    }
    if (feature === mapping.timestamp || feature === mapping.target) {
      errors.push(`Column "${feature}" cannot be both a feature and timestamp/target`);
    }
  }

  if (mapping.timestamp && known.has(mapping.timestamp)) {
    const index = parsed.headers.indexOf(mapping.timestamp);
    const invalid = parsed.rows.findIndex((row) => {
      const raw = row[index] ?? "";
      return raw.trim() !== "" && parseTimestamp(raw) === null;
    });
    if (invalid >= 0) {
      errors.push(`Column "${mapping.timestamp}" has an unparseable timestamp`);
    }
  }

  if (mapping.target && known.has(mapping.target)) {
    const index = parsed.headers.indexOf(mapping.target);
    const invalid = parsed.rows.findIndex((row) => {
      const raw = row[index] ?? "";
      return raw.trim() !== "" && parseNumeric(raw) === null;
    });
    if (invalid >= 0) {
      errors.push(`Target column "${mapping.target}" has non-numeric values`);
    }
  }

  return errors;
}

export function buildPreview(
  parsed: ParsedCsv,
  limit = 20,
  mapping?: ColumnMapping | null
): DatasetPreview {
  const bounded = Math.max(1, Math.min(limit, 500));
  const rows = parsed.rows.slice(0, bounded).map((row) => {
    const record: Record<string, string> = {};
    parsed.headers.forEach((header, index) => {
      record[header] = row[index] ?? "";
    });
    return record;
  });

  let dateStart: string | null = null;
  let dateEnd: string | null = null;
  if (mapping && parsed.headers.includes(mapping.timestamp)) {
    const index = parsed.headers.indexOf(mapping.timestamp);
    const dates = parsed.rows
      .map((row) => parseTimestamp(row[index] ?? ""))
      .filter((value): value is Date => value !== null)
      .sort((a, b) => a.getTime() - b.getTime());
    if (dates.length > 0) {
      dateStart = dates[0].toISOString();
      dateEnd = dates[dates.length - 1].toISOString();
    }
  }

  return {
    columns: parsed.headers,
    rows,
    row_count: parsed.rows.length,
    date_start: dateStart,
    date_end: dateEnd,
  };
}

function mode(values: number[]): number | null {
  if (values.length === 0) {
    return null;
  }
  const counts = new Map<number, number>();
  for (const value of values) {
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  let best: number | null = null;
  let bestCount = -1;
  for (const [value, count] of counts) {
    if (count > bestCount) {
      best = value;
      bestCount = count;
    }
  }
  return best;
}

export function buildQuality(parsed: ParsedCsv, mapping?: ColumnMapping | null): QualityReport {
  const timestampIndex =
    mapping && parsed.headers.includes(mapping.timestamp)
      ? parsed.headers.indexOf(mapping.timestamp)
      : 0;
  const targetIndex =
    mapping && parsed.headers.includes(mapping.target)
      ? parsed.headers.indexOf(mapping.target)
      : parsed.headers.length > 1
        ? 1
        : 0;

  const parsedDates: Date[] = [];
  const invalidTimestampRows: number[] = [];
  parsed.rows.forEach((row, rowIndex) => {
    const raw = row[timestampIndex] ?? "";
    if (raw.trim() === "") {
      return;
    }
    const date = parseTimestamp(raw);
    if (date === null) {
      invalidTimestampRows.push(rowIndex + 1);
    } else {
      parsedDates.push(date);
    }
  });

  const numericValues: number[] = [];
  const invalidTargetRows: number[] = [];
  parsed.rows.forEach((row, rowIndex) => {
    const raw = row[targetIndex] ?? "";
    if (raw.trim() === "") {
      return;
    }
    const value = parseNumeric(raw);
    if (value === null) {
      invalidTargetRows.push(rowIndex + 1);
    } else {
      numericValues.push(value);
    }
  });

  const sortedDates = [...parsedDates].sort((a, b) => a.getTime() - b.getTime());
  const seen = new Set<number>();
  let duplicateTimestamps = 0;
  for (const date of sortedDates) {
    const key = date.getTime();
    if (seen.has(key)) {
      duplicateTimestamps += 1;
    } else {
      seen.add(key);
    }
  }

  const deltas: number[] = [];
  for (let i = 1; i < sortedDates.length; i += 1) {
    deltas.push((sortedDates[i].getTime() - sortedDates[i - 1].getTime()) / 1000);
  }
  const frequency = mode(deltas);
  let irregularIntervals = 0;
  let gapCount = 0;
  if (frequency !== null && frequency > 0) {
    for (const delta of deltas) {
      if (delta !== frequency) {
        irregularIntervals += 1;
      }
      if (delta > frequency * 1.5) {
        gapCount += 1;
      }
    }
  }

  const missingValues: MissingValuesSummary[] = [];
  const total = parsed.rows.length;
  parsed.headers.forEach((header, index) => {
    const count = parsed.rows.reduce((acc, row) => {
      const raw = row[index] ?? "";
      return raw.trim() === "" ? acc + 1 : acc;
    }, 0);
    if (count > 0) {
      missingValues.push({
        column: header,
        count,
        percentage: total > 0 ? Math.round((count / total) * 10000) / 100 : 0,
      });
    }
  });

  const warnings: string[] = [];
  if (duplicateTimestamps > 0) {
    warnings.push(`${duplicateTimestamps} duplicate timestamp(s) detected`);
  }
  if (irregularIntervals > 0) {
    warnings.push(`${irregularIntervals} irregular interval(s) detected`);
  }
  if (gapCount > 0) {
    warnings.push(`${gapCount} gap(s) larger than the expected frequency`);
  }
  if (invalidTimestampRows.length > 0) {
    warnings.push(`${invalidTimestampRows.length} invalid timestamp(s)`);
  }
  if (invalidTargetRows.length > 0) {
    warnings.push(`${invalidTargetRows.length} non-numeric target value(s)`);
  }
  if (missingValues.length > 0) {
    warnings.push(`Missing values present in ${missingValues.length} column(s)`);
  }

  const is_valid =
    parsed.rows.length > 0 &&
    invalidTimestampRows.length === 0 &&
    invalidTargetRows.length === 0 &&
    duplicateTimestamps === 0;

  return {
    row_count: parsed.rows.length,
    column_count: parsed.headers.length,
    duplicate_timestamps: duplicateTimestamps,
    irregular_intervals: irregularIntervals,
    non_numeric_features:
      mapping && invalidTargetRows.length > 0 ? [mapping.target] : [],
    missing_values: missingValues,
    date_start: sortedDates.length > 0 ? sortedDates[0].toISOString() : null,
    date_end:
      sortedDates.length > 0
        ? sortedDates[sortedDates.length - 1].toISOString()
        : null,
    is_valid,
    warnings,
  };
}