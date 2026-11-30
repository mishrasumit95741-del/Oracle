export interface ReportMetrics {
  mae: number;
  rmse: number;
  mape?: number | null;
  count?: number | null;
}

export interface ReportMetadata {
  run_id: string;
  dataset_version_id: string;
  model_id: string;
  horizon: number;
  metrics: ReportMetrics | null;
  generated_at: string;
}

export interface ReportSummary {
  metadata: ReportMetadata;
  sections: string[];
  caveats: string[];
}