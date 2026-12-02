export interface ForecastPoint {
  timestamp: string;
  actual: number | null;
  predicted: number;
  lower_bound?: number | null;
  upper_bound?: number | null;
}

export interface ForecastMetrics {
  mae: number;
  rmse: number;
  count?: number;
  train_size?: number;
  test_size?: number;
  season?: number | null;
  model?: string;
  horizon?: number;
}

export interface ForecastRunDetail {
  id: string;
  owner_id: string;
  dataset_version_id: string;
  model_id: string;
  model_name: string;
  algorithm: string;
  horizon: number;
  status: string;
  metrics_json: ForecastMetrics | null;
  error_details: string | null;
  created_at: string;
  updated_at: string;
  points: ForecastPoint[];
}

export interface ForecastRunListItem {
  id: string;
  model_id: string;
  model_name: string;
  algorithm: string;
  dataset_version_id: string;
  horizon: number;
  status: string;
  metrics_json: ForecastMetrics | null;
  created_at: string;
}

export interface ForecastRunList {
  items: ForecastRunListItem[];
  total: number;
  page: number;
  page_size: number;
}

export interface ForecastCreate {
  dataset_version_id: string;
  model_id: string;
  horizon: number;
}