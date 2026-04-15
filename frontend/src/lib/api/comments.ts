// Comment endpoints for an event's thread: paginated list, create,
// delete, edit, and up/down/clear voting. Passing `userId` to `listByEvent`
// lets the backend pre-compute each comment's `userVote` so the UI can
// highlight the logged-in user's own votes without a second call.

import { apiFetch } from "./client";
import type { BackendComment, CommentsListResponse } from "./types";

export const commentsApi = {
  listByEvent(eventId: string, page = 1, limit = 10, userId?: string) {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });

    if (userId) {
      params.set("userId", userId);
    }

    return apiFetch<CommentsListResponse>(
      `/events/${eventId}/comments?${params.toString()}`,
    );
  },

  create(data: {
    eventId: string;
    userId: string;
    content: string;
    parentId?: string;
  }) {
    return apiFetch<BackendComment>("/comments", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  remove(commentId: string, userId: string) {
    const suffix = `?userId=${encodeURIComponent(userId)}`;
    return apiFetch<{ message: string }>(`/comments/${commentId}${suffix}`, {
      method: "DELETE",
    });
  },

  update(commentId: string, data: { userId: string; content: string }) {
    return apiFetch<BackendComment>(`/comments/${commentId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  },

  vote(commentId: string, data: { userId: string; value: -1 | 0 | 1 }) {
    return apiFetch<{
      commentId: string;
      userId: string;
      userVote: number;
      voteScore: number;
    }>(`/comments/${commentId}/vote`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  },
};
