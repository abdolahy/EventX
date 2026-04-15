// Notification endpoints: paginated list, unread badge count, and the
// two read-state mutations. The JWT identifies the calling user on the
// backend, so none of these methods take a userId parameter.

import { apiFetch } from "./client";
import type { BackendNotification } from "./types";

export const notificationsApi = {
  list(page?: number, limit?: number) {
    const params = new URLSearchParams();

    if (page) {
      params.set("page", String(page));
    }

    if (limit) {
      params.set("limit", String(limit));
    }

    const queryString = params.toString();
    return apiFetch<BackendNotification[]>(
      `/notifications${queryString ? `?${queryString}` : ""}`,
    );
  },

  unreadCount() {
    return apiFetch<{ unreadCount: number }>("/notifications/unread-count");
  },

  markRead(notificationId: string) {
    return apiFetch<BackendNotification>(`/notifications/${notificationId}/read`, {
      method: "PATCH",
    });
  },

  markAllRead() {
    return apiFetch<{ updated: number }>("/notifications/read-all", {
      method: "PATCH",
    });
  },
};
