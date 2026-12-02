export interface ScenarioCreate {
  name: string;
  run_id: string;
  model_id: string;
  assumptions_json: Record<string, unknown>;
}

export interface ScenarioListItem {
  id: string;
  name: string;
  run_id: string;
  created_at: string;
}

export interface ScenarioResultSummary {
  point_count: number;
  baseline_mean: number;
  scenario_mean: number;
  mean_delta: number;
}

export interface ScenarioDetail {
  id: string;
  owner_id: string;
  run_id: string;
  model_id: string;
  name: string;
  assumptions_json: Record<string, unknown> | null;
  result_summary: ScenarioResultSummary | null;
  created_at: string;
  updated_at: string;
}

export interface ScenarioDifferencePoint {
  timestamp: string;
  baseline: number;
  scenario: number;
  absolute_diff: number;
  percentage_diff?: number | null;
}

export interface ScenarioComparison {
  baseline_run_id: string;
  scenario_id: string;
  points: ScenarioDifferencePoint[];
  mean_absolute_diff?: number | null;
  mean_percentage_diff?: number | null;
}