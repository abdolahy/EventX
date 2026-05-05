
import { toast } from "sonner";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

const EDGE_ENDPOINT_HINT =
  "Make sure the web stack is running and reachable from this device.";

const SSR_API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://backend:4000/api/v1";

const SERVER_FETCH_START_EVENT = "eventx:server-fetch-start";
const SERVER_FETCH_DONE_EVENT = "eventx:server-fetch-done";

function emitServerFetchEvent(eventName: string) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(eventName));
  }
}

function getBrowserApiUrl(): string {
  if (typeof window === "undefined") return SSR_API_URL;
  const { protocol, hostname, port } = window.location;

  if (protocol === "http:" && port === "8080") {
    return `https://${hostname}:8443/api/v1`;
  }

  const currentPort = port ? `:${port}` : "";
  return `${protocol}//${hostname}${currentPort}/api/v1`;
}

export const API_URL = getBrowserApiUrl();

function getApiBaseCandidates(): string[] {
  if (typeof window === "undefined") {
    return [SSR_API_URL];
  }

  const preferredBase = getBrowserApiUrl();
  const { protocol, hostname, port } = window.location;
  const currentPort = port ? `:${port}` : "";
  const sameOrigin = `${protocol}//${hostname}${currentPort}/api/v1`;

  const bases = [preferredBase];
  if (!bases.includes(sameOrigin)) {
    bases.push(sameOrigin);
  }

  if (process.env.NEXT_PUBLIC_API_URL && !bases.includes(process.env.NEXT_PUBLIC_API_URL)) {
    bases.push(process.env.NEXT_PUBLIC_API_URL);
  }
  return bases;
}

async function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit,
  timeoutMs = 12000,
) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  emitServerFetchEvent(SERVER_FETCH_START_EVENT);

  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
    emitServerFetchEvent(SERVER_FETCH_DONE_EVENT);
  }
}

function getAccessToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  return localStorage.getItem("accessToken");
}

// Lightweight check so hooks can short-circuit polls that would
// otherwise fire for signed-out visitors and clutter the console with
// 401/404 noise from auth-required endpoints.
export function hasAccessToken(): boolean {
  return !!getAccessToken();
}

function getRefreshToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  return localStorage.getItem("refreshToken");
}

function buildHeaders(headers?: HeadersInit) {
  const mergedHeaders = new Headers(headers);

  if (!mergedHeaders.has("Content-Type")) {
    mergedHeaders.set("Content-Type", "application/json");
  }

  const token = getAccessToken();
  if (token) {
    mergedHeaders.set("Authorization", `Bearer ${token}`);
  }

  return mergedHeaders;
}

async function parseJsonOrEmpty(response: Response) {
  return response.json().catch(() => ({}));
}

export function setTokens(access: string, refresh: string) {
  localStorage.setItem("accessToken", access);
  localStorage.setItem("refreshToken", refresh);
}

export function clearTokens() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
}

function showSessionExpiredToast() {
  if (typeof window !== "undefined") {
    toast.error("Session expired. Please log in again.");
  }
}

async function tryRefresh(baseUrl = API_URL): Promise<boolean> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    showSessionExpiredToast();
    return false;
  }

  try {
    const response = await fetchWithTimeout(`${baseUrl}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) {
      clearTokens();
      showSessionExpiredToast();
      return false;
    }

    const data = await response.json();
    setTokens(data.accessToken, data.refreshToken);
    return true;
  } catch {
    clearTokens();
    showSessionExpiredToast();
    return false;
  }
}

export async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const fetchOptions = options;
  const headers = buildHeaders(fetchOptions.headers);
  const bases = getApiBaseCandidates();
  let lastNetworkError: Error | null = null;

  for (const base of bases) {
    try {
      const response = await fetchWithTimeout(`${base}${path}`, {
        ...fetchOptions,
        headers,
      });

      if (response.status === 401) {
        // Try to refresh token if available
        if (getRefreshToken()) {
          const refreshed = await tryRefresh(base);

          if (refreshed) {
            const latestAccessToken = getAccessToken();
            if (latestAccessToken) {
              headers.set("Authorization", `Bearer ${latestAccessToken}`);
            } else {
              headers.delete("Authorization");
            }

            const retry = await fetchWithTimeout(`${base}${path}`, {
              ...fetchOptions,
              headers,
            });

            if (!retry.ok) {
              const errorBody = await parseJsonOrEmpty(retry);
              throw new ApiError(
                (errorBody as { message?: string }).message ||
                  `Request failed: ${retry.status}`,
                retry.status,
              );
            }

            if (retry.status === 204) {
              return {} as T;
            }

            return retry.json();
          }
        }

        // No refresh token or refresh failed - show session expired
        if (!getAccessToken()) {
          showSessionExpiredToast();
        }

        // After showing toast, throw the 401 error
        const errorBody = await parseJsonOrEmpty(response);
        throw new ApiError(
          (errorBody as { message?: string }).message || "Session expired. Please log in again.",
          response.status,
        );
      }

      if (!response.ok) {
        const errorBody = await parseJsonOrEmpty(response);

        if (response.status === 404 && path.includes("/events")) {
          throw new ApiError(`App API is not reachable. ${EDGE_ENDPOINT_HINT}`, 404);
        }

        throw new ApiError(
          (errorBody as { message?: string }).message ||
            `Request failed: ${response.status}`,
          response.status,
        );
      }

      if (response.status === 204) {
        return {} as T;
      }

      return response.json();
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        lastNetworkError = new Error(
          `Request timed out. ${EDGE_ENDPOINT_HINT}`,
        );
        continue;
      }

      if (error instanceof TypeError) {
        lastNetworkError = new Error(
          `Cannot reach the app API. ${EDGE_ENDPOINT_HINT}`,
        );
        continue;
      }

      throw error;
    }
  }

  if (lastNetworkError) {
    throw lastNetworkError;
  }

  throw new Error("Request failed");
}
