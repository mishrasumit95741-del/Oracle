import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";

vi.mock("../../src/api/datasetsApi", () => ({
  datasetsApi: {
    list: vi.fn(),
    get: vi.fn(),
    upload: vi.fn(),
    remove: vi.fn(),
  },
}));

import { datasetsApi } from "../../src/api/datasetsApi";
import { AuthProvider } from "../../src/context/AuthContext";
import { ToastProvider } from "../../src/components/feedback/ToastProvider";
import { DatasetDetailPage } from "../../src/pages/DatasetDetailPage";

const getMock = datasetsApi.get as unknown as ReturnType<typeof vi.fn>;
const removeMock = datasetsApi.remove as unknown as ReturnType<typeof vi.fn>;

const detail = {
  id: "abc",
  owner_id: "u1",
  name: "demand.csv",
  source: "upload",
  file_hash: "b".repeat(64),
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
  file_path: "abc.csv",
  schema_json: null,
};

function renderDetail() {
  return render(
    <MemoryRouter initialEntries={["/datasets/abc"]}>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route path="/datasets/:datasetId" element={<DatasetDetailPage />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );
}

describe("DatasetDetailPage", () => {
  beforeEach(() => {
    getMock.mockReset().mockResolvedValue(detail);
    removeMock.mockReset().mockResolvedValue(undefined);
  });

  it("loads and shows dataset provenance", async () => {
    renderDetail();
    expect(await screen.findByRole("heading", { name: "demand.csv" })).toBeInTheDocument();
    expect(screen.getByText("abc.csv")).toBeInTheDocument();
  });

  it("deletes the dataset after confirmation", async () => {
    const user = userEvent.setup();
    renderDetail();

    await screen.findByRole("heading", { name: "demand.csv" });
    await user.click(screen.getByRole("button", { name: "Delete dataset" }));

    const dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Delete" }));

    await waitFor(() => expect(removeMock).toHaveBeenCalledWith("abc"));
  });
});