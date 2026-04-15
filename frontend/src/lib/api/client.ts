const EDGE_ENDPOINT_HINT =
  "Start the web stack with `make up-web` and use https://localhost:8443 or http://localhost:8080.";

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://localhost:8443/api/v1";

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

export function setTokens(access: string, refresh: string) {
  localStorage.setItem("accessToken", access);
  localStorage.setItem("refreshToken", refresh);
}

export function clearTokens() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
}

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
