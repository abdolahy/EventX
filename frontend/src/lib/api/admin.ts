// Admin API surface.
//
// The admin panel was trimmed to a single responsibility (approving
// organizations), so this client module only exposes the three calls the
// UI actually needs: login, list organizations, review (approve/reject)
// an organization. The older moderation endpoints (users, bans, reports,
// flagged/deleted comments, warnings) still exist on the backend but are
// not surfaced here — re-add them only if the UI grows a matching flow.

import { apiFetch } from "./client";
import type { OrganizationProfile } from "./types";

// An organization row, enriched with the owner user so the panel can show
// names/emails without a second round-trip.
export interface AdminOrganization extends OrganizationProfile {
  user?: {
    id: string;
    email: string;
    username: string | null;
    firstName: string;
    lastName: string;
    isBanned: boolean;
    createdAt: string;
  };
}

export const adminApi = {
  // Verify admin credentials. The backend returns the resolved username so
  // the client can store the canonical form in localStorage.
  login(username: string, password: string) {
    return apiFetch<{
      success: boolean;
      username: string;
      message?: string;
      accessToken?: string;
      refreshToken?: string;
      user?: {
        id: string;
        email: string;
        firstName: string;
        lastName: string;
        username: string | null;
        role: string;
        isOrganizer: boolean;
        onboardingCompleted: boolean;
        isBanned: boolean;
      };
    }>("/admin/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
  },

  // Fetch every organization (pending, approved, rejected). The admin
  // username travels in a custom header — auth is a simple shared-secret
  // style guard on the backend, not a cookie session.
  listOrganizations(adminUsername: string) {
    return apiFetch<AdminOrganization[]>("/admin/organizations", {
      headers: { "x-admin-username": adminUsername },
    });
  },

  // Approve or reject a pending organization. The backend treats this as
  // an idempotent state transition, so calling it on an already-approved
  // org is a no-op rather than an error.
  reviewOrganization(
    id: string,
    status: "APPROVED" | "REJECTED",
    adminUsername: string,
  ) {
    return apiFetch<AdminOrganization>(`/admin/organizations/${id}/review`, {
      method: "PATCH",
      headers: { "x-admin-username": adminUsername },
      body: JSON.stringify({ status }),
    });
  },

  // Ban a user (super admin only)
  banUser(userId: string, adminUsername: string) {
    return apiFetch<{ success: boolean; message: string }>(`/admin/users/${userId}/ban`, {
      method: "PATCH",
      headers: { "x-admin-username": adminUsername },
    });
  },

  // Unban a user (super admin only)
  unbanUser(userId: string, adminUsername: string) {
    return apiFetch<{ success: boolean; message: string }>(`/admin/users/${userId}/unban`, {
      method: "PATCH",
      headers: { "x-admin-username": adminUsername },
    });
  },
};
