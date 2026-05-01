// Auth endpoints: signup, password login, "me" (current user), and manual
// token refresh. Note that `client.ts` handles refresh transparently on
// 401 — consumers should rarely need to call `authApi.refresh` directly.

import { apiFetch } from "./client";
import type { AuthResponse, BackendUser } from "./types";

export const authApi = {
  register(data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    username: string;
    isOrganizer?: boolean;
    organizationName?: string;
    organizationDescription?: string;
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

  changePassword(currentPassword: string, newPassword: string) {
    return apiFetch<{ success: boolean }>("/auth/change-password", {
      method: "POST",
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },

  refresh(refreshToken: string | null) {
    return apiFetch<AuthResponse>("/auth/refresh", {
      method: "POST",
      body: JSON.stringify({ refreshToken }),
    });
  },
};
