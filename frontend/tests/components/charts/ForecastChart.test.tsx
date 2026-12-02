import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ForecastChart } from "../../../src/components/charts/ForecastChart";
import type { ForecastPoint } from "../../../src/types/forecast";

const points: ForecastPoint[] = [
  { timestamp: "2024-01-01T00:00:00Z", actual: 10, predicted: 11 },
  { timestamp: "2024-01-01T01:00:00Z", actual: 20, predicted: 19 },
  { timestamp: "2024-01-01T02:00:00Z", actual: 30, predicted: 31 },
];

describe("ForecastChart", () => {
  it("renders an actual-versus-predicted chart", () => {
    render(<ForecastChart points={points} />);
    expect(
      screen.getByRole("img", { name: "Actual versus predicted forecast" })
    ).toBeInTheDocument();
    expect(screen.getByText("Actual")).toBeInTheDocument();
    expect(screen.getByText("Predicted")).toBeInTheDocument();
  });

  it("shows an empty state without points", () => {
    render(<ForecastChart points={[]} />);
    expect(screen.getByText("No forecast points to chart.")).toBeInTheDocument();
  });
});