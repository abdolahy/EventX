// Low-level API client shared by every `lib/api/*` module.
//
// Responsibilities:
//  - hold the canonical API base URL (from env, with a sensible fallback),
//  - inject the JWT access token into outgoing requests,
//  - transparently refresh the token on 401 responses and retry once,
//  - try a same-origin fallback base when the primary base fails, so the
//    dev setup (nginx on 8443 or direct on 8080) works without config.

// Custom error class for API errors with status codes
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

// Build-time fallback, only used during SSR when no window is available.
// In the browser we always derive the base from window.location so the app
// works on localhost, a LAN IP, or any other host the user types — no
// hardcoded origin, no rebuild required.
const SSR_API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://backend:4000/api/v1";

function getBrowserApiUrl(): string {
  if (typeof window === "undefined") return SSR_API_URL;
  const { protocol, hostname, port } = window.location;

  // In this stack, HTTP on :8080 redirects API requests to HTTPS on :8443.
  // Hitting HTTPS directly avoids cross-origin redirect side effects on auth headers.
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

// Wraps `fetch` with an AbortController so a hung network call can't
// block the UI forever. 12s is long enough for a slow dev DB query but
// short enough that users see a toast instead of a frozen screen.
async function fetchWithTimeout(
  input: RequestInfo | URL,
  init: RequestInit,
  timeoutMs = 12000,
) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

function getAccessToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  return localStorage.getItem("accessToken");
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

// Persist a freshly issued token pair. Called by the login flow and
// also by `tryRefresh` when it successfully exchanges a refresh token.
export function setTokens(access: string, refresh: string) {
  localStorage.setItem("accessToken", access);
  localStorage.setItem("refreshToken", refresh);
}

export function clearTokens() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
}

// Attempts to exchange the stored refresh token for a new access/refresh
// pair. Returns true on success. On any failure (missing token, non-2xx,
// network error) we clear both tokens so the next request triggers the
// login flow instead of looping on stale credentials.
async function tryRefresh(baseUrl = API_URL): Promise<boolean> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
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
      return false;
    }

    const data = await response.json();
    setTokens(data.accessToken, data.refreshToken);
    return true;
  } catch {
    clearTokens();
    return false;
  }
}

// The one function every `lib/api/*` module calls.
//
// Control flow:
//   1. For each candidate base URL, send the request.
//   2. If the server responds 401 and we have a refresh token, try to
//      refresh and retry the request exactly once against the same base.
//   3. Non-ok responses throw with the server-provided message if any.
//   4. Network errors (timeout / TypeError from fetch) are caught and
//      we fall through to the next candidate base. Only if *all* bases
//      fail do we surface the user-friendly hint.
export async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = buildHeaders(options.headers);
  const bases = getApiBaseCandidates();
  let lastNetworkError: Error | null = null;

  for (const base of bases) {
    try {
      const response = await fetchWithTimeout(`${base}${path}`, {
        ...options,
        headers,
      });

      if (response.status === 401 && getRefreshToken()) {
        const refreshed = await tryRefresh(base);

        if (refreshed) {
          const latestAccessToken = getAccessToken();
          if (latestAccessToken) {
            headers.set("Authorization", `Bearer ${latestAccessToken}`);
          } else {
            headers.delete("Authorization");
          }

          const retry = await fetchWithTimeout(`${base}${path}`, {
            ...options,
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
