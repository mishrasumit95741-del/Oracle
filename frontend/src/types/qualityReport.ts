export interface MissingValuesSummary {
  column: string;
  count: number;
  percentage: number;
}

export interface QualityReport {
  row_count: number;
  column_count: number;
  duplicate_timestamps: number;
  irregular_intervals: number;
  non_numeric_features: string[];
  missing_values: MissingValuesSummary[];
  date_start: string | null;
  date_end: string | null;
  is_valid: boolean;
  warnings: string[];
}