export interface ColumnInfo {
  name: string;
  index: number;
  inferred_type: string;
  sample: string[];
  missing: number;
}

export interface ColumnInspection {
  column_count: number;
  row_count: number;
  columns: ColumnInfo[];
}

export interface ColumnMapping {
  timestamp: string;
  target: string;
  features: string[];
}

export interface DatasetPreview {
  columns: string[];
  rows: Record<string, string>[];
  row_count: number;
  date_start: string | null;
  date_end: string | null;
}

export interface DatasetVersionInfo {
  id: string;
  dataset_id: string;
  version: number;
  row_count: number | null;
  date_start: string | null;
  date_end: string | null;
  created_at: string;
}