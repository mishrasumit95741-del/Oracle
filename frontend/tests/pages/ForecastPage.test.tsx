import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("../../src/api/datasetsApi", () => ({
  datasetsApi: {
    list: vi.fn(),
    get: vi.fn(),
    listVersions: vi.fn(),
    getQuality: vi.fn(),
  },
}));

vi.mock("../../src/api/modelsApi", () => ({
  modelsApi: { list: vi.fn() },
}));

vi.mock("../../src/api/forecastsApi", () => ({
  forecastsApi: { list: vi.fn(), create: vi.fn(), get: vi.fn() },
}));

import { datasetsApi } from "../../src/api/datasetsApi";
import { modelsApi } from "../../src/api/modelsApi";
import { forecastsApi } from "../../src/api/forecastsApi";
import { ForecastPage } from "../../src/pages/ForecastPage";
import { renderWithProviders } from "../utils/renderWithProviders";

const listMock = datasetsApi.list as unknown as ReturnType<typeof vi.fn>;
const getMock = datasetsApi.get as unknown as ReturnType<typeof vi.fn>;
const versionsMock = datasetsApi.listVersions as unknown as ReturnType<typeof vi.fn>;
const qualityMock = datasetsApi.getQuality as unknown as ReturnType<typeof vi.fn>;
const modelsMock = modelsApi.list as unknown as ReturnType<typeof vi.fn>;
const createMock = forecastsApi.create as unknown as ReturnType<typeof vi.fn>;

const dataset = {
  id: "d1",
  owner_id: "u1",
  name: "demand.csv",
  source: "upload",
  file_hash: "a".repeat(64),
  created_at: "2024-01-01T00:00:00Z",
};

const detail = {
  ...dataset,
  file_path: "d1.csv",
  schema_json: {
    mapping: { timestamp: "timestamp", target: "target", features: ["feature"] },
  },
  updated_at: "2024-01-01T00:00:00Z",
};

const model = {
  id: "m1",
  name: "naive-baseline",
  algorithm: "naive",
  version: "1.0",
  created_at: "2024-01-01T00:00:00Z",
};

const run = {
  id: "r1",
  owner_id: "u1",
  dataset_version_id: "v1",
  model_id: "m1",
  model_name: "naive-baseline",
  algorithm: "naive",
  horizon: 6,
  status: "completed",
  metrics_json: { mae: 1.5, rmse: 2.5, count: 6 },
  error_details: null,
  created_at: "2024-01-01T00:00:00Z",
  updated_at: "2024-01-01T00:00:00Z",
  points: [
    { timestamp: "2024-01-01T00:00:00Z", actual: 10, predicted: 11 },
    { timestamp: "2024-01-01T01:00:00Z", actual: 20, predicted: 19 },
  ],
};

describe("ForecastPage", () => {
  beforeEach(() => {
    listMock.mockReset().mockResolvedValue([dataset]);
    getMock.mockReset().mockResolvedValue(detail);
    versionsMock.mockReset().mockResolvedValue([{ id: "v1" }]);
    qualityMock.mockReset().mockResolvedValue({
      row_count: 48,
      column_count: 3,
      duplicate_timestamps: 0,
      irregular_intervals: 0,
      non_numeric_features: [],
      missing_values: [],
      date_start: null,
      date_end: null,
      is_valid: true,
      warnings: [],
    });
    modelsMock.mockReset().mockResolvedValue([model]);
    createMock.mockReset().mockResolvedValue(run);
  });

  it("shows a loading state while options load", () => {
    listMock.mockReturnValue(new Promise(() => {}));
    modelsMock.mockReturnValue(new Promise(() => {}));
    renderWithProviders(<ForecastPage />, { route: "/forecasts" });
    expect(screen.getByText("Loading forecast options...")).toBeInTheDocument();
  });

  it("shows an error when loading fails", async () => {
    listMock.mockRejectedValue(new Error("boom"));
    renderWithProviders(<ForecastPage />, { route: "/forecasts" });
    expect(await screen.findByText("boom")).toBeInTheDocument();
  });

  it("runs a baseline forecast and shows metrics and chart", async () => {
    const user = userEvent.setup();
    renderWithProviders(<ForecastPage />, { route: "/forecasts" });

    const select = await screen.findByLabelText("Dataset");
    await user.selectOptions(select, "d1");

    const start = await screen.findByRole("button", { name: "Start baseline forecast" });
    await waitFor(() => expect(start).toBeEnabled());
    await user.click(start);

    await waitFor(() =>
      expect(createMock).toHaveBeenCalledWith({
        dataset_version_id: "v1",
        model_id: "m1",
        horizon: 6,
      })
    );
    expect(await screen.findByText("MAE")).toBeInTheDocument();
    expect(screen.getByText("RMSE")).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "Actual versus predicted forecast" })
    ).toBeInTheDocument();
    expect(screen.getByText("Baseline model details")).toBeInTheDocument();
  });

  it("shows an error when the forecast fails", async () => {
    createMock.mockRejectedValue(new Error("forecast failed"));
    const user = userEvent.setup();
    renderWithProviders(<ForecastPage />, { route: "/forecasts" });

    await user.selectOptions(await screen.findByLabelText("Dataset"), "d1");
    const start = await screen.findByRole("button", { name: "Start baseline forecast" });
    await waitFor(() => expect(start).toBeEnabled());
    await user.click(start);

    expect(await screen.findByText("forecast failed")).toBeInTheDocument();
  });
});