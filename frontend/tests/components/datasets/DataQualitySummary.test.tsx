import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { DataQualitySummary } from "../../../src/components/datasets/DataQualitySummary";
import type { QualityReport } from "../../../src/types/qualityReport";

const ready: QualityReport = {
  row_count: 48,
  column_count: 5,
  duplicate_timestamps: 0,
  irregular_intervals: 0,
  non_numeric_features: [],
  missing_values: [],
  date_start: "2024-01-01T00:00:00Z",
  date_end: "2024-01-02T23:00:00Z",
  is_valid: true,
  warnings: [],
};

const needsWork: QualityReport = {
  ...ready,
  duplicate_timestamps: 1,
  irregular_intervals: 2,
  non_numeric_features: ["target"],
  missing_values: [{ column: "target", count: 1, percentage: 2.1 }],
  is_valid: false,
  warnings: [
    "1 duplicate timestamp(s) detected",
    "2 irregular interval(s) detected",
    "Missing values present in 1 column(s)",
  ],
};

describe("DataQualitySummary", () => {
  it("shows a ready status when the report is valid", () => {
    render(<DataQualitySummary report={ready} />);
    expect(screen.getByText("Ready for forecasting")).toBeInTheDocument();
    expect(screen.getByText("No quality warnings.")).toBeInTheDocument();
  });

  it("shows warnings and a needs-correction status", () => {
    render(<DataQualitySummary report={needsWork} />);
    expect(screen.getByText("Needs correction")).toBeInTheDocument();
    expect(screen.getByText("1 duplicate timestamp(s) detected")).toBeInTheDocument();
    expect(screen.getByText("2 irregular interval(s) detected")).toBeInTheDocument();
    expect(screen.getByText("target")).toBeInTheDocument();
  });
});