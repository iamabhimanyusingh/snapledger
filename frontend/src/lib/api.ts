import { API_CONFIG, API_ERRORS } from "@/lib/constants/api";
import { AUTH_CONFIG, PUBLIC_AUTH_ROUTES } from "@/lib/constants/auth";
import { HttpStatusCode } from "@/lib/constants/http";
import { NumberValues } from "@/lib/constants/numbers";

export class ApiError extends Error {
  status: number;
  details: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

export type QueryParamValue = string | number | boolean | null | undefined;

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  params?: Record<string, QueryParamValue>;
  body?: unknown;
  skipAuthRedirect?: boolean;
}

function buildUrl(
  path: string,
  params?: Record<string, QueryParamValue>,
): string {
  const base = API_CONFIG.baseUrl.replace(/\/+$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${base}${normalizedPath}`);

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url.toString();
}

function getStoredToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    return window.localStorage.getItem(AUTH_CONFIG.tokenStorageKey);
  } catch {
    return null;
  }
}

function handleUnauthorized() {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.removeItem(AUTH_CONFIG.tokenStorageKey);
  } catch {
    // Ignore storage errors.
  }

  const currentPath = window.location.pathname;
  if (!PUBLIC_AUTH_ROUTES.includes(currentPath)) {
    window.location.href = AUTH_CONFIG.loginRoute;
  }
}

function extractErrorMessage(payload: unknown, fallback: string): string {
  if (typeof payload === "string" && payload.trim()) {
    return payload;
  }
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    if (typeof record.detail === "string") {
      return record.detail;
    }
    if (
      Array.isArray(record.detail) &&
      record.detail.length > NumberValues.zero
    ) {
      const first = record.detail[NumberValues.zero] as
        Record<string, unknown> | undefined;
      if (first && typeof first.msg === "string") {
        return first.msg;
      }
    }
    if (typeof record.message === "string") {
      return record.message;
    }
  }
  return fallback;
}

export async function apiFetch<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { params, body, headers, skipAuthRedirect = false, ...rest } = options;
  const url = buildUrl(path, params);

  const isFormData =
    typeof FormData !== "undefined" && body instanceof FormData;
  const requestHeaders = new Headers(headers);

  if (
    body !== undefined &&
    !isFormData &&
    !requestHeaders.has("Content-Type")
  ) {
    requestHeaders.set("Content-Type", "application/json");
  }

  const token = getStoredToken();
  if (token && !requestHeaders.has("Authorization")) {
    requestHeaders.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...rest,
      headers: requestHeaders,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(API_ERRORS.networkError, HttpStatusCode.networkError);
  }

  if (response.status === HttpStatusCode.unauthorized && !skipAuthRedirect) {
    handleUnauthorized();
  }

  if (response.status === HttpStatusCode.noContent) {
    return undefined as T;
  }

  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const payload = isJson
    ? await response.json().catch(() => null)
    : await response.text().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      extractErrorMessage(payload, API_ERRORS.unexpectedError),
      response.status,
      payload,
    );
  }

  return payload as T;
}
