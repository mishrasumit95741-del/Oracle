import { httpClient } from "./httpClient";
import { API_BASE_URL, endpoints } from "./endpoints";
import { clearToken, getToken } from "../lib/tokenStorage";
import { toApiError } from "./apiErrors";
import type { ReportSummary } from "../types/report";
import { DEMO_MODE } from "../demo/demoMode";

export const reportsApi = {
  get: (runId: string): Promise<ReportSummary> =>
    DEMO_MODE
      ? Promise.reject(new Error("Reports need the backend"))
      : httpClient.get<ReportSummary>(endpoints.reportByRun(runId)),

  exportCsv: async (runId: string): Promise<Blob> => {
    if (DEMO_MODE) {
      throw new Error("Reports need the backend");
    }
    const token = getToken();
    const response = await fetch(`${API_BASE_URL}${endpoints.reportExport(runId)}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    if (!response.ok) {
      if (response.status === 401) {
        clearToken();
      }
      const body = await response.json().catch(() => null);
      throw toApiError(
        response.status,
        body,
        response.headers.get("X-Request-ID") ?? undefined
      );
    }
    return response.blob();
  },
};

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}