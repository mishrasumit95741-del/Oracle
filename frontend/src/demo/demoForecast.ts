import { ApiError } from "../api/apiErrors";
import type { ModelListItem } from "../types/model";
import type {
  ForecastCreate,
  ForecastPoint,
  ForecastRunDetail,
  ForecastRunList,
  ForecastRunListItem,
} from "../types/forecast";
import type { ColumnMapping } from "../types/dataset";
import { parseCsv, parseNumeric, parseTimestamp, validateMapping } from "./demoCsv";
import { getDataset, publicSessionUser } from "./demoStore";

const FORECASTS_KEY = "oracle.demo.forecasts.v1";

export const DEMO_MODELS: ModelListItem[] = [
  {
    id: "demo-model-naive",
    name: "naive-baseline",
    algorithm: "naive",
    version: "1.0",
    created_at: "2024-01-01T00:00:00Z",
  },
  {
    id: "demo-model-seasonal",
    name: "seasonal-naive-baseline",
    algorithm: "seasonal_naive",
    version: "1.0",
    created_at: "2024-01-01T00:00:00Z",
  },
];

export function demoModels(): ModelListItem[] {
  return DEMO_MODELS;
}

interface LocalResult {
  points: ForecastPoint[];
  mae: number;
  rmse: number;
  season: number | null;
  trainSize: number;
  testSize: number;
}

function inferSeason(timestamps: Date[]): number | null {
  if (timestamps.length < 4) {
    return null;
  }
  const intervals: number[] = [];
  for (let i = 1; i < timestamps.length; i += 1) {
    const delta = (timestamps[i].getTime() - timestamps[i - 1].getTime()) / 1000;
    if (delta > 0) {
      intervals.push(delta);
    }
  }
  if (intervals.length === 0) {
    return null;
  }
  const ordered = [...intervals].sort((a, b) => a - b);
  const median = ordered[Math.floor(ordered.length / 2)];
  if (median <= 0) {
    return null;
  }
  const season = Math.round(86400 / median);
  if (season < 2 || timestamps.length < 2 * season) {
    return null;
  }
  return season;
}

function computeBaseline(
  csv: string,
  mapping: ColumnMapping,
  horizon: number,
  algorithm: string
): LocalResult {
  const parsed = parseCsv(csv);
  const errors = validateMapping(mapping, parsed);
  if (errors.length > 0) {
    throw new Error(errors[0]);
  }
  if (horizon <= 0) {
    throw new Error("Horizon must be greater than zero");
  }

  const timestampIndex = parsed.headers.indexOf(mapping.timestamp);
  const targetIndex = parsed.headers.indexOf(mapping.target);
  const series: { timestamp: Date; value: number }[] = [];
  parsed.rows.forEach((row) => {
    const rawTimestamp = row[timestampIndex] ?? "";
    const rawValue = row[targetIndex] ?? "";
    if (rawTimestamp.trim() === "" || rawValue.trim() === "") {
      return;
    }
    const timestamp = parseTimestamp(rawTimestamp);
    const value = parseNumeric(rawValue);
    if (timestamp !== null && value !== null) {
      series.push({ timestamp, value });
    }
  });
  series.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());

  if (series.length <= horizon) {
    throw new Error(
      "Dataset is too short for the requested horizon; need more rows than the horizon"
    );
  }

  const train = series.slice(0, series.length - horizon);
  const test = series.slice(series.length - horizon);

  let season: number | null = null;
  const predicted: number[] = [];
  if (algorithm === "naive") {
    const last = train[train.length - 1].value;
    for (let i = 0; i < horizon; i += 1) {
      predicted.push(last);
    }
  } else if (algorithm === "seasonal_naive") {
    season = inferSeason(series.map((point) => point.timestamp));
    if (season === null) {
      throw new Error("Not enough periodic data for a seasonal naive baseline");
    }
    for (let i = 0; i < horizon; i += 1) {
      predicted.push(train[train.length - season + (i % season)].value);
    }
  } else {
    throw new Error(`Unsupported baseline model: ${algorithm}`);
  }

  const points: ForecastPoint[] = test.map((point, index) => ({
    timestamp: point.timestamp.toISOString(),
    actual: point.value,
    predicted: predicted[index],
  }));

  const mae =
    points.reduce((acc, point) => acc + Math.abs((point.actual ?? 0) - point.predicted), 0) /
    points.length;
  const rmse = Math.sqrt(
    points.reduce((acc, point) => acc + ((point.actual ?? 0) - point.predicted) ** 2, 0) /
      points.length
  );

  return {
    points,
    mae,
    rmse,
    season,
    trainSize: train.length,
    testSize: test.length,
  };
}

function readStore(): ForecastRunDetail[] {
  try {
    const raw = window.localStorage.getItem(FORECASTS_KEY);
    return raw ? (JSON.parse(raw) as ForecastRunDetail[]) : [];
  } catch {
    return [];
  }
}

function writeStore(runs: ForecastRunDetail[]): void {
  window.localStorage.setItem(FORECASTS_KEY, JSON.stringify(runs));
}

function ownerId(): string {
  const user = publicSessionUser();
  if (!user) {
    throw new ApiError(401, "authentication_error", "Not authenticated");
  }
  return user.id;
}

export function demoCreateForecast(payload: ForecastCreate): ForecastRunDetail {
  const owner = ownerId();
  const dataset = getDataset(payload.dataset_version_id);
  if (!dataset || dataset.owner_id !== owner) {
    throw new ApiError(404, "not_found", "Dataset not found");
  }
  const mapping = dataset.schema_json?.mapping;
  if (!mapping) {
    throw new ApiError(
      422,
      "validation_error",
      "Dataset has no saved column mapping; configure mapping first"
    );
  }
  const model = DEMO_MODELS.find((item) => item.id === payload.model_id);
  if (!model) {
    throw new ApiError(422, "validation_error", "Unknown model");
  }

  let result: LocalResult;
  try {
    result = computeBaseline(dataset.csv, mapping, payload.horizon, model.algorithm);
  } catch (error) {
    throw new ApiError(
      422,
      "validation_error",
      error instanceof Error ? error.message : "Forecast failed"
    );
  }

  const now = new Date().toISOString();
  const run: ForecastRunDetail = {
    id: `demo-forecast-${Date.now()}`,
    owner_id: owner,
    dataset_version_id: dataset.id,
    model_id: model.id,
    model_name: model.name,
    algorithm: model.algorithm,
    horizon: payload.horizon,
    status: "completed",
    metrics_json: {
      mae: result.mae,
      rmse: result.rmse,
      count: result.points.length,
      train_size: result.trainSize,
      test_size: result.testSize,
      season: result.season,
      model: model.algorithm,
      horizon: payload.horizon,
    },
    error_details: null,
    created_at: now,
    updated_at: now,
    points: result.points,
  };
  writeStore([run, ...readStore()]);
  return run;
}

export function demoListForecasts(): ForecastRunList {
  const owner = ownerId();
  const items: ForecastRunListItem[] = readStore()
    .filter((run) => run.owner_id === owner)
    .map((run) => ({
      id: run.id,
      model_id: run.model_id,
      model_name: run.model_name,
      algorithm: run.algorithm,
      dataset_version_id: run.dataset_version_id,
      horizon: run.horizon,
      status: run.status,
      metrics_json: run.metrics_json,
      created_at: run.created_at,
    }));
  return { items, total: items.length, page: 1, page_size: items.length || 20 };
}

export function demoGetForecast(id: string): ForecastRunDetail {
  const owner = ownerId();
  const run = readStore().find((item) => item.id === id && item.owner_id === owner);
  if (!run) {
    throw new ApiError(404, "not_found", "Forecast run not found");
  }
  return run;
}