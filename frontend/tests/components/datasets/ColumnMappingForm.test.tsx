import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ColumnMappingForm } from "../../../src/components/datasets/ColumnMappingForm";
import type { ColumnInfo } from "../../../src/types/dataset";

const columns: ColumnInfo[] = [
  { name: "timestamp", index: 0, inferred_type: "timestamp", sample: ["2024-01-01T00:00:00Z"], missing: 0 },
  { name: "target", index: 1, inferred_type: "numeric", sample: ["10"], missing: 0 },
  { name: "feature1", index: 2, inferred_type: "numeric", sample: ["1.5"], missing: 0 },
  { name: "feature2", index: 3, inferred_type: "string", sample: ["a"], missing: 0 },
];

describe("ColumnMappingForm", () => {
  it("saves the inferred mapping", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<ColumnMappingForm columns={columns} onSave={onSave} />);

    await user.click(screen.getByRole("button", { name: "Save mapping" }));

    expect(onSave).toHaveBeenCalledWith({
      timestamp: "timestamp",
      target: "target",
      features: ["feature1", "feature2"],
    });
  });

  it("shows a validation message when timestamp equals target", async () => {
    const onSave = vi.fn();
    const user = userEvent.setup();
    render(<ColumnMappingForm columns={columns} onSave={onSave} />);

    await user.selectOptions(screen.getByLabelText("Target column"), "timestamp");
    await user.click(screen.getByRole("button", { name: "Save mapping" }));

    expect(
      await screen.findByText("Timestamp and target columns must differ")
    ).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
  });

  it("toggles optional feature columns", async () => {
    const onSave = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<ColumnMappingForm columns={columns} onSave={onSave} />);

    await user.click(screen.getByLabelText("feature1"));
    await user.click(screen.getByRole("button", { name: "Save mapping" }));

    expect(onSave).toHaveBeenCalledWith({
      timestamp: "timestamp",
      target: "target",
      features: ["feature2"],
    });
  });
});