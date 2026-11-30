import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("../../src/api/datasetsApi", () => ({
  datasetsApi: {
    list: vi.fn(),
    get: vi.fn(),
    upload: vi.fn(),
    remove: vi.fn(),
  },
}));

import { datasetsApi } from "../../src/api/datasetsApi";
import { DatasetWorkspacePage } from "../../src/pages/DatasetWorkspacePage";
import { renderWithProviders } from "../utils/renderWithProviders";

const listMock = datasetsApi.list as unknown as ReturnType<typeof vi.fn>;
const removeMock = datasetsApi.remove as unknown as ReturnType<typeof vi.fn>;

const dataset = {
  id: "1",
  owner_id: "u1",
  name: "demand.csv",
  source: "upload",
  file_hash: "a".repeat(64),
  created_at: "2026-01-01T00:00:00Z",
};

describe("DatasetWorkspacePage", () => {
  beforeEach(() => {
    listMock.mockReset().mockResolvedValue([dataset]);
    removeMock.mockReset().mockResolvedValue(undefined);
  });

  it("lists datasets and deletes after confirmation", async () => {
    const user = userEvent.setup();
    renderWithProviders(<DatasetWorkspacePage />, { route: "/datasets" });

    expect(await screen.findByText("demand.csv")).toBeInTheDocument();

    await user.click(screen.getAllByRole("button", { name: "Delete" })[0]);
    const dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Delete" }));

    await waitFor(() => expect(removeMock).toHaveBeenCalledWith("1"));
  });
});