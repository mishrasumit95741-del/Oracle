import { API_BASE_URL, endpoints } from "./endpoints";
import { ApiError, toApiError } from "./apiErrors";
import { clearToken, getToken } from "../lib/tokenStorage";
import type {
  ColumnInspection,
  ColumnMapping,
  DatasetPreview,
  DatasetVersionInfo,
} from "../types/dataset";
import type { QualityReport } from "../types/qualityReport";
import { DEMO_MODE } from "../demo/demoMode";
import {
  createDataset,
  deleteDataset,
  getDataset,
  inspectDataset,
  listDatasets,
  previewDataset,
  publicSessionUser,
  qualityDataset,
  saveMapping as saveDemoMapping,
  type DemoDataset,
} from "../demo/demoStore";

export interface DatasetListItem {
  id: string;
  owner_id: string;
  name: string;
  source: string;
  file_hash: string;
  created_at: string;
  size?: number | null;
}

export interface DatasetDetail extends DatasetListItem {
  file_path: string;
  schema_json: Record<string, unknown> | null;
  updated_at: string;
}

export type { DatasetVersionInfo };

function toListItem(dataset: DemoDataset): DatasetListItem {
  return {
    id: dataset.id,
    owner_id: dataset.owner_id,
    name: dataset.name,
    source: dataset.source,
    file_hash: dataset.file_hash,
    created_at: dataset.created_at,
    size: dataset.size,
  };
}

function toDetail(dataset: DemoDataset): DatasetDetail {
  return {
    ...toListItem(dataset),
    file_path: dataset.file_path,
    schema_json: dataset.schema_json as Record<string, unknown> | null,
    updated_at: dataset.updated_at,
  };
}

function currentOwnerId(): string | null {
  return publicSessionUser()?.id ?? null;
}

function requireDemoDataset(id: string): DemoDataset {
  const dataset = getDataset(id);
  const ownerId = currentOwnerId();
  if (!dataset || (ownerId && dataset.owner_id !== ownerId)) {
    throw new ApiError(404, "not_found", "Dataset not found");
  }
  return dataset;
}

async function parse<T>(response: Response): Promise<T> {
  if (response.status === 204) {
    return undefined as T;
  }
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401) {
      clearToken();
    }
    throw toApiError(
      response.status,
      body,
      response.headers.get("X-Request-ID") ?? undefined
    );
  }
  return body as T;
}

function authHeaders(extra?: Record<string, string>): Record<string, string> | undefined {
  const token = getToken();
  if (!token && !extra) {
    return undefined;
  }
  return { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...extra };
}

export const datasetsApi = {
  list: async (): Promise<DatasetListItem[]> => {
    if (DEMO_MODE) {
      const ownerId = currentOwnerId();
      if (!ownerId) {
        return [];
      }
      return listDatasets(ownerId).map(toListItem);
    }
    const response = await fetch(`${API_BASE_URL}${endpoints.datasets}`, {
      headers: authHeaders(),
    });
    return parse<DatasetListItem[]>(response);
  },

  get: async (id: string): Promise<DatasetDetail> => {
    if (DEMO_MODE) {
      return toDetail(requireDemoDataset(id));
    }
    const response = await fetch(`${API_BASE_URL}${endpoints.datasetById(id)}`, {
      headers: authHeaders(),
    });
    return parse<DatasetDetail>(response);
  },

  listVersions: async (id: string): Promise<DatasetVersionInfo[]> => {
    if (DEMO_MODE) {
      const dataset = requireDemoDataset(id);
      const report = qualityDataset(id);
      return [
        {
          id: dataset.id,
          dataset_id: dataset.id,
          version: 1,
          row_count: report?.row_count ?? null,
          date_start: report?.date_start ?? null,
          date_end: report?.date_end ?? null,
          created_at: dataset.created_at,
        },
      ];
    }
    const response = await fetch(`${API_BASE_URL}${endpoints.datasetVersions(id)}`, {
      headers: authHeaders(),
    });
    return parse<DatasetVersionInfo[]>(response);
  },

  upload: async (file: File): Promise<DatasetDetail> => {
    if (DEMO_MODE) {
      const ownerId = currentOwnerId();
      if (!ownerId) {
        throw new ApiError(401, "authentication_error", "Not authenticated");
      }
      const text = await file.text();
      return toDetail(createDataset(ownerId, file.name, text));
    }
    const form = new FormData();
    form.append("file", file);
    const response = await fetch(`${API_BASE_URL}${endpoints.datasetUpload}`, {
      method: "POST",
      headers: authHeaders(),
      body: form,
    });
    return parse<DatasetDetail>(response);
  },

  remove: async (id: string): Promise<void> => {
    if (DEMO_MODE) {
      requireDemoDataset(id);
      deleteDataset(id);
      return;
    }
    const response = await fetch(`${API_BASE_URL}${endpoints.datasetById(id)}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    await parse<void>(response);
  },

  getColumns: async (id: string): Promise<ColumnInspection> => {
    if (DEMO_MODE) {
      requireDemoDataset(id);
      const inspection = inspectDataset(id);
      if (!inspection) {
        throw new ApiError(404, "not_found", "Dataset not found");
      }
      return inspection;
    }
    const response = await fetch(`${API_BASE_URL}${endpoints.datasetColumns(id)}`, {
      headers: authHeaders(),
    });
    return parse<ColumnInspection>(response);
  },

  saveMapping: async (id: string, mapping: ColumnMapping): Promise<DatasetDetail> => {
    if (DEMO_MODE) {
      const updated = saveDemoMapping(id, mapping);
      if (!updated) {
        throw new ApiError(404, "not_found", "Dataset not found");
      }
      return toDetail(updated);
    }
    const response = await fetch(`${API_BASE_URL}${endpoints.datasetMapping(id)}`, {
      method: "PUT",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(mapping),
    });
    return parse<DatasetDetail>(response);
  },

  getPreview: async (id: string, limit = 20): Promise<DatasetPreview> => {
    if (DEMO_MODE) {
      requireDemoDataset(id);
      const preview = previewDataset(id, limit);
      if (!preview) {
        throw new ApiError(404, "not_found", "Dataset not found");
      }
      return preview;
    }
    const response = await fetch(
      `${API_BASE_URL}${endpoints.datasetPreview(id)}?limit=${limit}`,
      { headers: authHeaders() }
    );
    return parse<DatasetPreview>(response);
  },

  getQuality: async (id: string): Promise<QualityReport> => {
    if (DEMO_MODE) {
      requireDemoDataset(id);
      const report = qualityDataset(id);
      if (!report) {
        throw new ApiError(404, "not_found", "Dataset not found");
      }
      return report;
    }
    const response = await fetch(`${API_BASE_URL}${endpoints.datasetQuality(id)}`, {
      headers: authHeaders(),
    });
    return parse<QualityReport>(response);
  },
};