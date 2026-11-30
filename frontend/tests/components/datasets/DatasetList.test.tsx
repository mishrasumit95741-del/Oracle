import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DatasetList } from "../../../src/components/datasets/DatasetList";
import { renderWithProviders } from "../../utils/renderWithProviders";

const datasets = [
  {
    id: "1",
    owner_id: "u1",
    name: "demand.csv",
    source: "upload",
    file_hash: "a".repeat(64),
    created_at: "2026-01-01T00:00:00Z",
    size: 2048,
  },
];

describe("DatasetList", () => {
  it("renders dataset rows with metadata", () => {
    renderWithProviders(
      <DatasetList datasets={datasets} loading={false} error={null} onRequestDelete={() => {}} />
    );
    expect(screen.getByText("demand.csv")).toBeInTheDocument();
    expect(screen.getByText("2.0 KB")).toBeInTheDocument();
    expect(screen.getByText("aaaaaaaaaaaa…")).toBeInTheDocument();
  });

  it("invokes delete callback", async () => {
    const onRequestDelete = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(
      <DatasetList datasets={datasets} loading={false} error={null} onRequestDelete={onRequestDelete} />
    );
    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(onRequestDelete).toHaveBeenCalledWith(datasets[0]);
  });

  it("shows an empty state", () => {
    renderWithProviders(
      <DatasetList datasets={[]} loading={false} error={null} onRequestDelete={() => {}} />
    );
    expect(screen.getByText("No datasets uploaded yet.")).toBeInTheDocument();
  });
});