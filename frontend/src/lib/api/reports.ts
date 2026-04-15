import { apiFetch } from "./client";

export const reportsApi = {
  reportComment(commentId: string, data: { reporterUserId: string; reason: string }) {
    return apiFetch<{ id: string; alreadyReported: boolean }>(
      `/reports/comments/${commentId}`,
      {
        method: "POST",
        body: JSON.stringify(data),
      },
    );
  },

  reportMessage(messageId: string, data: { reporterUserId: string; reason: string }) {
    return apiFetch<{ id: string; alreadyReported: boolean }>(
      `/reports/messages/${messageId}`,
      {
        method: "POST",
        body: JSON.stringify(data),
      },
    );
  },

  reportUser(userId: string, data: { reporterUserId: string; reason: string }) {
    return apiFetch<{ id: string; alreadyReported: boolean }>(
      `/reports/users/${userId}`,
      {
        method: "POST",
        body: JSON.stringify(data),
      },
    );
  },
};
