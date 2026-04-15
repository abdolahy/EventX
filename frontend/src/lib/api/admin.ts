import { apiFetch } from "./client";
import type {
  BackendBooking,
  BackendComment,
  BackendEvent,
  BackendUser,
  OrganizationProfile,
} from "./types";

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

export interface AdminModerationUser extends BackendUser {
  moderationScore: number;
  moderationOffenseCount: number;
  commentTimeoutUntil: string | null;
  commentBanUntil: string | null;
}

export type AdminReportStatus = "OPEN" | "REVIEWED" | "RESOLVED";
export type AdminReportTargetType = "COMMENT" | "MESSAGE" | "USER";

export interface AdminDeletedComment {
  id: string;
  commentId: string;
  userId: string;
  deletedAt: string;
  user: {
    id: string;
    email: string;
    username: string | null;
    firstName: string;
    lastName: string;
  };
  comment: {
    id: string;
    eventId: string;
    userId: string | null;
    username: string;
    content: string;
    isDeleted: boolean;
    createdAt: string;
    updatedAt: string;
    event: {
      id: string;
      title: string;
    };
    user: {
      id: string;
      username: string | null;
      firstName: string;
      lastName: string;
    } | null;
  };
}

export interface AdminFlaggedComment {
  id: string;
  createdAt: string;
  action: string | null;
  reason: string | null;
  offenseCount: number | null;
  timeoutUntil: string | null;
  commentBanUntil: string | null;
  metadataEventId: string | null;
  user: {
    id: string;
    username: string | null;
    firstName: string;
    lastName: string;
    email: string;
  };
  comment: {
    id: string;
    eventId: string;
    userId: string | null;
    username: string;
    content: string;
    isDeleted: boolean;
    createdAt: string;
    updatedAt: string;
    event: {
      id: string;
      title: string;
    };
  } | null;
}

export interface AdminModerationReport {
  id: string;
  reporterUserId: string;
  targetType: AdminReportTargetType;
  targetId: string;
  reason: string;
  status: AdminReportStatus;
  createdAt: string;
  updatedAt: string;
  reporter: {
    id: string;
    username: string | null;
    firstName: string;
    lastName: string;
    email: string;
  };
  target: unknown;
}

export const adminApi = {
  login(username: string, password: string) {
    return apiFetch<{ success: boolean; username: string; message?: string }>(
      "/admin/login",
      {
        method: "POST",
        body: JSON.stringify({ username, password }),
      },
    );
  },

  listOrganizations(adminUsername: string) {
    return apiFetch<AdminOrganization[]>("/admin/organizations", {
      headers: { "x-admin-username": adminUsername },
    });
  },

  getStats(adminUsername: string) {
    return apiFetch<{
      users: { total: number; banned: number };
      organizations: { total: number; pending: number };
      events: { total: number };
      comments: { total: number };
      bookings: { total: number };
    }>("/admin/stats", {
      headers: { "x-admin-username": adminUsername },
    });
  },

  listUsers(adminUsername: string) {
    return apiFetch<BackendUser[]>("/admin/users", {
      headers: { "x-admin-username": adminUsername },
    });
  },

  getUserDetails(id: string, adminUsername: string) {
    return apiFetch<
      BackendUser & {
        events: BackendEvent[];
        comments: (BackendComment & {
          event: { id: string; title: string };
        })[];
        bookings: BackendBooking[];
        _count: { events: number; comments: number; bookings: number };
      }
    >(`/admin/users/${id}`, {
      headers: { "x-admin-username": adminUsername },
    });
  },

  getOrgDetails(id: string, adminUsername: string) {
    return apiFetch<
      AdminOrganization & {
        events: (BackendEvent & {
          _count: { comments: number; bookings: number };
        })[];
        comments: (BackendComment & {
          user: BackendUser;
          event: { id: string; title: string };
        })[];
      }
    >(`/admin/organizations/${id}`, {
      headers: { "x-admin-username": adminUsername },
    });
  },

  banOrganization(id: string, adminUsername: string) {
    return apiFetch<AdminOrganization>(`/admin/organizations/${id}/ban`, {
      method: "PATCH",
      headers: { "x-admin-username": adminUsername },
    });
  },

  unbanOrganization(id: string, adminUsername: string) {
    return apiFetch<AdminOrganization>(`/admin/organizations/${id}/unban`, {
      method: "PATCH",
      headers: { "x-admin-username": adminUsername },
    });
  },

  unbanUser(id: string, adminUsername: string) {
    return apiFetch<{ success: true; user: BackendUser; message: string }>(
      `/admin/users/${id}/unban`,
      {
        method: "PATCH",
        headers: { "x-admin-username": adminUsername },
      },
    );
  },

  banUser(id: string, adminUsername: string) {
    return apiFetch<{ success: true; user: BackendUser; message: string }>(
      `/admin/users/${id}/ban`,
      {
        method: "PATCH",
        headers: { "x-admin-username": adminUsername },
      },
    );
  },

  listModerationUsers(adminUsername: string, search?: string) {
    const params = new URLSearchParams();

    if (search?.trim()) {
      params.set("search", search.trim());
    }

    const suffix = params.toString() ? `?${params.toString()}` : "";
    return apiFetch<AdminModerationUser[]>(`/admin/moderation/users${suffix}`, {
      headers: { "x-admin-username": adminUsername },
    });
  },

  listDeletedComments(adminUsername: string, page = 1, limit = 20) {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    return apiFetch<{
      data: AdminDeletedComment[];
      meta: { total: number; page: number; limit: number; totalPages: number };
    }>(`/admin/moderation/deleted-comments?${params.toString()}`, {
      headers: { "x-admin-username": adminUsername },
    });
  },

  listFlaggedComments(adminUsername: string, limit = 50) {
    const params = new URLSearchParams({ limit: String(limit) });
    return apiFetch<{ data: AdminFlaggedComment[] }>(
      `/admin/moderation/flagged-comments?${params.toString()}`,
      {
        headers: { "x-admin-username": adminUsername },
      },
    );
  },

  listReports(
    adminUsername: string,
    options?: {
      page?: number;
      limit?: number;
      status?: AdminReportStatus;
      targetType?: AdminReportTargetType;
    },
  ) {
    const params = new URLSearchParams({
      page: String(options?.page ?? 1),
      limit: String(options?.limit ?? 20),
    });

    if (options?.status) {
      params.set("status", options.status);
    }

    if (options?.targetType) {
      params.set("targetType", options.targetType);
    }

    return apiFetch<{
      data: AdminModerationReport[];
      meta: { total: number; page: number; limit: number; totalPages: number };
    }>(`/admin/moderation/reports?${params.toString()}`, {
      headers: { "x-admin-username": adminUsername },
    });
  },

  updateReportStatus(
    reportId: string,
    status: AdminReportStatus,
    adminUsername: string,
  ) {
    return apiFetch<AdminModerationReport>(
      `/admin/moderation/reports/${reportId}/status`,
      {
        method: "PATCH",
        headers: { "x-admin-username": adminUsername },
        body: JSON.stringify({ status }),
      },
    );
  },

  revertUserModeration(
    userId: string,
    adminUsername: string,
    options?: { resetHistory?: boolean },
  ) {
    return apiFetch<{
      success: true;
      user: AdminModerationUser;
      message: string;
    }>(`/admin/moderation/users/${userId}/revert`, {
      method: "PATCH",
      headers: { "x-admin-username": adminUsername },
      body: JSON.stringify({ resetHistory: Boolean(options?.resetHistory) }),
    });
  },

  restoreDeletedComment(commentId: string, adminUsername: string) {
    return apiFetch<{ success: true; message: string }>(
      `/admin/moderation/comments/${commentId}/restore`,
      {
        method: "PATCH",
        headers: { "x-admin-username": adminUsername },
      },
    );
  },

  listApprovedOrganizations(adminUsername: string) {
    return apiFetch<AdminOrganization[]>("/admin/organizations/approved", {
      headers: { "x-admin-username": adminUsername },
    });
  },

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

  deleteComment(id: string, adminUsername: string) {
    return apiFetch<{ success: true; message: string }>(`/admin/comments/${id}`, {
      method: "DELETE",
      headers: { "x-admin-username": adminUsername },
    });
  },

  warnUser(id: string, reason: string, adminUsername: string) {
    return apiFetch<{ success: true; message: string }>(`/admin/users/${id}/warn`, {
      method: "POST",
      headers: { "x-admin-username": adminUsername },
      body: JSON.stringify({ reason }),
    });
  },

  getUserActivity(id: string, adminUsername: string) {
    return apiFetch<{
      user: BackendUser & {
        moderationScore: number;
        moderationOffenseCount: number;
        commentTimeoutUntil: string | null;
        commentBanUntil: string | null;
      };
      events: BackendEvent[];
      comments: (BackendComment & { event: { id: string; title: string } })[];
      bookings: BackendBooking[];
      deletedComments: {
        comment: BackendComment & { event: { id: string; title: string } };
        deletedAt: string;
      }[];
      stats: {
        totalEvents: number;
        totalComments: number;
        totalBookings: number;
        deletedCommentCount: number;
      };
    }>(`/admin/users/${id}/activity`, {
      headers: { "x-admin-username": adminUsername },
    });
  },
};
