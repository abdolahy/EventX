// Low-level API client shared by every `lib/api/*` module.
//
// Responsibilities:
//  - hold the canonical API base URL (from env, with a sensible fallback),
//  - inject the JWT access token into outgoing requests,
//  - transparently refresh the token on 401 responses and retry once,
//  - try a same-origin fallback base when the primary base fails, so the
//    dev setup (nginx on 8443 or direct on 8080) works without config.

// User-facing hint shown when every candidate base URL fails — points
// developers at the commands that start the stack instead of leaving them
// guessing at a generic "network error".
const EDGE_ENDPOINT_HINT =
  "Start the web stack with `make up-web` and use https://localhost:8443 or http://localhost:8080.";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://localhost:8443/api/v1";

// Returns the ordered list of API base URLs to try. The configured base
// always comes first; if we're in the browser and the current origin is a
// different host/port, we append a "same-origin" fallback so that e.g.
// hitting the app at https://localhost:8443 still works when API_URL is
// pointing at a different dev port.
function getApiBaseCandidates(): string[] {
  const bases = [API_URL];

  if (typeof window !== "undefined") {
    const { protocol, hostname, port } = window.location;
    const currentPort = port ? `:${port}` : "";
    const sameOriginApi = `${protocol}//${hostname}${currentPort}/api/v1`;

    if (!bases.includes(sameOriginApi)) {
      bases.push(sameOriginApi);
    }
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
            throw new Error(
              (errorBody as { message?: string }).message ||
                `Request failed: ${retry.status}`,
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
          throw new Error(`App API is not reachable. ${EDGE_ENDPOINT_HINT}`);
        }

        throw new Error(
          (errorBody as { message?: string }).message ||
            `Request failed: ${response.status}`,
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
