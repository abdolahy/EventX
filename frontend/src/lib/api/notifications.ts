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
