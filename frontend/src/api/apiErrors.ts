export interface ApiErrorBody {
  code?: string;
  message?: string;
  details?: unknown;
}

export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;
  requestId?: string;

  constructor(
    status: number,
    code: string,
    message: string,
    details?: unknown,
    requestId?: string
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
    this.requestId = requestId;
  }
}

export function toApiError(status: number, body: unknown, requestId?: string): ApiError {
  const payload = (body ?? {}) as { error?: ApiErrorBody };
  const error = payload.error ?? {};
  return new ApiError(
    status,
    error.code ?? "http_error",
    error.message ?? "Request failed",
    error.details,
    requestId
  );
}