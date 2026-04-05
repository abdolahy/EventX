const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

// ── Token helpers ──────────────────────────────────────────────────
function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("accessToken");
}

function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("refreshToken");
}

export function setTokens(access: string, refresh: string) {
  localStorage.setItem("accessToken", access);
  localStorage.setItem("refreshToken", refresh);
}

export function clearTokens() {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
}

// ── Core fetch wrapper ─────────────────────────────────────────────
async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  const token = getAccessToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  // Try to refresh token on 401
  if (res.status === 401 && getRefreshToken()) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      headers["Authorization"] = `Bearer ${getAccessToken()}`;
      const retry = await fetch(`${API_URL}${path}`, { ...options, headers });
      if (!retry.ok) {
        const err = await retry.json().catch(() => ({}));
        throw new Error(err.message || `Request failed: ${retry.status}`);
      }
      return retry.json();
    }
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `Request failed: ${res.status}`);
  }

  // Handle 204 No Content
  if (res.status === 204) return {} as T;
  return res.json();
}

async function tryRefresh(): Promise<boolean> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;

  try {
    const res = await fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });

    if (!res.ok) {
      clearTokens();
      return false;
    }

    const data = await res.json();
    setTokens(data.accessToken, data.refreshToken);
    return true;
  } catch {
    clearTokens();
    return false;
  }
}

// ── Auth API ───────────────────────────────────────────────────────
export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: BackendUser;
}

export interface BackendUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  isOrganizer: boolean;
  isBanned?: boolean;
  avatarUrl: string | null;
  onboardingCompleted?: boolean;
  createdAt?: string;
}

export const authApi = {
  register(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    isOrganizer?: boolean;
  }) {
    return apiFetch<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  login(data: { email: string; password: string }) {
    return apiFetch<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  me() {
    return apiFetch<BackendUser>("/auth/me");
  },

  refresh() {
    const refreshToken = getRefreshToken();
    return apiFetch<AuthResponse>("/auth/refresh", {
      method: "POST",
      body: JSON.stringify({ refreshToken }),
    });
  },
};

// ── Events API ─────────────────────────────────────────────────────
export interface BackendEvent {
  id: string;
  title: string;
  description: string | null;
  type: "PUBLIC" | "PRIVATE";
  status: "DRAFT" | "PUBLISHED" | "CANCELLED" | "COMPLETED";
  startTime: string;
  endTime: string | null;
  locationType: "ONLINE" | "PHYSICAL";
  location: string | null;
  capacity: number | null;
  remainingCapacity: number | null;
  organizerId: string;
  organizer?: { firstName: string; lastName: string };
  tags?: { tag: string }[];
  createdAt: string;
}

export const eventsApi = {
  async list() {
    const res = await apiFetch<{ data: BackendEvent[] }>("/events");
    return res.data;
  },

  get(id: string) {
    return apiFetch<BackendEvent>(`/events/${id}`);
  },
};

// ── Bookings API ───────────────────────────────────────────────────
export interface BackendBooking {
  id: string;
  userId: string;
  eventId: string;
  status: string;
  createdAt: string;
}

export const bookingsApi = {
  book(eventId: string, userId: string) {
    return apiFetch<BackendBooking>(`/bookings/events/${eventId}`, {
      method: "POST",
      body: JSON.stringify({ userId }),
    });
  },

  async listByEvent(eventId: string) {
    const res = await apiFetch<{ data: BackendBooking[] }>(`/bookings/events/${eventId}`);
    return res.data;
  },

  async listByUser(userId: string) {
    const res = await apiFetch<{ data: BackendBooking[] }>(`/bookings/user/${userId}`);
    return res.data;
  },

  confirm(bookingId: string) {
    return apiFetch<BackendBooking>(`/bookings/${bookingId}/confirm`, { method: "PATCH" });
  },

  cancel(bookingId: string) {
    return apiFetch<BackendBooking>(`/bookings/${bookingId}/cancel`, { method: "PATCH" });
  },
};

// ── Users API ──────────────────────────────────────────────────────
export const usersApi = {
  me() {
    return apiFetch<BackendUser>("/users/me");
  },

  updateProfile(data: { firstName?: string; lastName?: string; avatarUrl?: string }) {
    return apiFetch<BackendUser>("/users/me", {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },
};
