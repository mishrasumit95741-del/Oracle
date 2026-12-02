import { httpClient } from "./httpClient";
import { API_BASE_URL, endpoints } from "./endpoints";
import { ApiError, toApiError } from "./apiErrors";
import { clearToken, getToken } from "../lib/tokenStorage";
import type { Page } from "../types/common";
import type {
  ScenarioComparison,
  ScenarioCreate,
  ScenarioDetail,
  ScenarioListItem,
} from "../types/scenario";
import { DEMO_MODE } from "../demo/demoMode";

function authHeaders(extra?: Record<string, string>): Record<string, string> | undefined {
  const token = getToken();
  if (!token && !extra) {
    return undefined;
  }
  return { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...extra };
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

const EMPTY_PAGE: Page<ScenarioListItem> = {
  items: [],
  total: 0,
  page: 1,
  page_size: 20,
};

export const scenariosApi = {
  list: async (): Promise<Page<ScenarioListItem>> => {
    if (DEMO_MODE) {
      return EMPTY_PAGE;
    }
    return httpClient.get<Page<ScenarioListItem>>(endpoints.scenarios);
  },

  create: async (payload: ScenarioCreate): Promise<ScenarioDetail> => {
    if (DEMO_MODE) {
      throw new ApiError(400, "demo_unavailable", "Scenarios need the backend");
    }
    return httpClient.post<ScenarioDetail>(endpoints.scenarios, payload);
  },

  get: async (id: string): Promise<ScenarioDetail> => {
    if (DEMO_MODE) {
      throw new ApiError(404, "not_found", "Scenario not found");
    }
    return httpClient.get<ScenarioDetail>(endpoints.scenarioById(id));
  },

  compare: async (id: string): Promise<ScenarioComparison> => {
    if (DEMO_MODE) {
      throw new ApiError(404, "not_found", "Scenario not found");
    }
    return httpClient.get<ScenarioComparison>(endpoints.scenarioComparison(id));
  },

  remove: async (id: string): Promise<void> => {
    if (DEMO_MODE) {
      return;
    }
    const response = await fetch(`${API_BASE_URL}${endpoints.scenarioById(id)}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    await parse<void>(response);
  },
};