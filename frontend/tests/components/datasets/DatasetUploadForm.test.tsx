import { describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DatasetUploadForm } from "../../../src/components/datasets/DatasetUploadForm";
import { renderWithProviders } from "../../utils/renderWithProviders";

describe("DatasetUploadForm", () => {
  it("uploads a selected CSV file", async () => {
    const onUpload = vi.fn().mockResolvedValue({});
    const user = userEvent.setup();
    renderWithProviders(<DatasetUploadForm onUpload={onUpload} />);

    const file = new File(["a,b\n1,2\n"], "demand.csv", { type: "text/csv" });
    await user.upload(screen.getByLabelText("CSV file"), file);
    await user.click(screen.getByRole("button", { name: "Upload" }));

    await waitFor(() => expect(onUpload).toHaveBeenCalledTimes(1));
    expect(await screen.findByText("Uploaded demand.csv")).toBeInTheDocument();
  });

  it("rejects non-CSV files client-side", async () => {
    const onUpload = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(<DatasetUploadForm onUpload={onUpload} />);

    const file = new File(["a,b\n1,2\n"], "data.txt", { type: "text/plain" });
    fireEvent.change(screen.getByLabelText("CSV file"), { target: { files: [file] } });
    await user.click(screen.getByRole("button", { name: "Upload" }));

    expect(await screen.findByText("Only CSV files are accepted")).toBeInTheDocument();
    expect(onUpload).not.toHaveBeenCalled();
  });

  it("shows API errors", async () => {
    const onUpload = vi.fn().mockRejectedValue(new Error("File exceeds maximum size"));
    const user = userEvent.setup();
    renderWithProviders(<DatasetUploadForm onUpload={onUpload} />);

    const file = new File(["a,b\n1,2\n"], "demand.csv", { type: "text/csv" });
    await user.upload(screen.getByLabelText("CSV file"), file);
    await user.click(screen.getByRole("button", { name: "Upload" }));

    expect(await screen.findByText("File exceeds maximum size")).toBeInTheDocument();
  });
});