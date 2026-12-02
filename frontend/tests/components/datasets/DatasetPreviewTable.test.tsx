import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { DatasetPreviewTable } from "../../../src/components/datasets/DatasetPreviewTable";
import type { DatasetPreview } from "../../../src/types/dataset";

const preview: DatasetPreview = {
  columns: ["timestamp", "target"],
  rows: [
    { timestamp: "2024-01-01T00:00:00Z", target: "10" },
    { timestamp: "2024-01-01T01:00:00Z", target: "20" },
  ],
  row_count: 5,
  date_start: "2024-01-01T00:00:00Z",
  date_end: "2024-01-01T01:00:00Z",
};

describe("DatasetPreviewTable", () => {
  it("renders the bounded row summary and sample values", () => {
    render(<DatasetPreviewTable preview={preview} />);

    expect(screen.getByText("Showing 2 of 5 rows (bounded preview).")).toBeInTheDocument();
    expect(screen.getByText("10")).toBeInTheDocument();
    expect(screen.getByText("20")).toBeInTheDocument();
    expect(screen.getByText("timestamp")).toBeInTheDocument();
    expect(screen.getByText("target")).toBeInTheDocument();
  });

  it("shows the row, column and date range summary", () => {
    render(<DatasetPreviewTable preview={preview} />);

    expect(screen.getByText("Rows")).toBeInTheDocument();
    expect(screen.getByText("Columns")).toBeInTheDocument();
    expect(screen.getByText("Date range")).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
  });
});