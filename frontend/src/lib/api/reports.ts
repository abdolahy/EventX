// User-facing "report" endpoints — the three places where a normal
// user can flag content (comments, DMs, other users). The response's
// `alreadyReported` flag lets the UI show "you've already reported
// this" instead of duplicating the report.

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
