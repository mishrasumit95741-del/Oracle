import { API_BASE_URL } from "./endpoints";
import { ApiError, toApiError } from "./apiErrors";
import { clearToken, getToken } from "../lib/tokenStorage";

type Method = "GET" | "POST" | "PATCH";

interface RequestOptions {
  method?: Method;
  body?: unknown;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers();
  headers.set("Accept", "application/json");
  if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }
  const token = getToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    if (response.status === 401) {
      clearToken();
    }
    throw toApiError(response.status, body, response.headers.get("X-Request-ID") ?? undefined);
  }

  if (body === null) {
    throw new ApiError(response.status, "empty_response", "Empty response from server");
  }

  return body as T;
}

export const httpClient = {
  get: <T>(path: string) => request<T>(path, { method: "GET" }),
  post: <T>(path: string, body?: unknown) => request<T>(path, { method: "POST", body }),
  patch: <T>(path: string, body?: unknown) => request<T>(path, { method: "PATCH", body }),
};