import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("../../src/api/forecastsApi", () => ({
  forecastsApi: { list: vi.fn(), create: vi.fn(), get: vi.fn() },
}));

import { forecastsApi } from "../../src/api/forecastsApi";
import { ForecastHistoryPage } from "../../src/pages/ForecastHistoryPage";
import { renderWithProviders } from "../utils/renderWithProviders";

const listMock = forecastsApi.list as unknown as ReturnType<typeof vi.fn>;
const getMock = forecastsApi.get as unknown as ReturnType<typeof vi.fn>;

const item = {
  id: "r1",
  model_id: "m1",
  model_name: "naive-baseline",
  algorithm: "naive",
  dataset_version_id: "v1",
  horizon: 6,
  status: "completed",
  metrics_json: { mae: 1.5, rmse: 2.5, count: 6 },
  created_at: "2024-01-01T00:00:00Z",
};

const detail = {
  ...item,
  owner_id: "u1",
  error_details: null,
  updated_at: "2024-01-01T00:00:00Z",
  points: [{ timestamp: "2024-01-01T00:00:00Z", actual: 10, predicted: 11 }],
};

describe("ForecastHistoryPage", () => {
  beforeEach(() => {
    listMock.mockReset().mockResolvedValue({
      items: [item],
      total: 1,
      page: 1,
      page_size: 20,
    });
    getMock.mockReset().mockResolvedValue(detail);
  });

  it("lists prior runs and shows a selected run", async () => {
    const user = userEvent.setup();
    renderWithProviders(<ForecastHistoryPage />, { route: "/forecasts/history" });

    expect(await screen.findByText("naive-baseline")).toBeInTheDocument();
    expect(screen.getByText("1.50")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "View" }));

    await waitFor(() => expect(getMock).toHaveBeenCalledWith("r1"));
    expect(
      await screen.findByRole("img", { name: "Actual versus predicted forecast" })
    ).toBeInTheDocument();
  });

  it("shows an empty state when there are no runs", async () => {
    listMock.mockResolvedValue({ items: [], total: 0, page: 1, page_size: 20 });
    renderWithProviders(<ForecastHistoryPage />, { route: "/forecasts/history" });
    expect(await screen.findByText("No forecast runs yet.")).toBeInTheDocument();
  });

  it("shows an error when loading fails", async () => {
    listMock.mockRejectedValue(new Error("history failed"));
    renderWithProviders(<ForecastHistoryPage />, { route: "/forecasts/history" });
    expect(await screen.findByText("history failed")).toBeInTheDocument();
  });
});