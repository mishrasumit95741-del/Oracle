import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MetricsTable } from "../../../src/components/forecasts/MetricsTable";

describe("MetricsTable", () => {
  it("renders MAE and RMSE", () => {
    render(<MetricsTable metrics={{ mae: 1.234, rmse: 2.345, count: 6 }} />);
    expect(screen.getByText("MAE")).toBeInTheDocument();
    expect(screen.getByText("1.23")).toBeInTheDocument();
    expect(screen.getByText("RMSE")).toBeInTheDocument();
    expect(screen.getByText("2.35")).toBeInTheDocument();
    expect(screen.getByText("6")).toBeInTheDocument();
  });

  it("renders the season when present", () => {
    render(<MetricsTable metrics={{ mae: 1, rmse: 1, season: 24 }} />);
    expect(screen.getByText("Season")).toBeInTheDocument();
    expect(screen.getByText("24")).toBeInTheDocument();
  });

  it("renders nothing without metrics", () => {
    const { container } = render(<MetricsTable metrics={null} />);
    expect(container).toBeEmptyDOMElement();
  });
});