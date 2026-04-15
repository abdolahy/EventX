// Direct messaging endpoints: send a message, fetch the thread between
// two users, and list the inbox (one row per unique conversation for
// the calling user). Real-time delivery happens over a separate socket
// — this module is only for the REST fallback / initial hydration.

import { apiFetch } from "./client";
import type {
  DirectConversationSummary,
  DirectMessage,
} from "./types";

export const messagesApi = {
  send(data: { senderId: string; receiverId: string; content: string }) {
    return apiFetch<DirectMessage>("/messages", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  listConversation(data: {
    userId: string;
    otherUserId: string;
    limit?: number;
  }) {
    const params = new URLSearchParams({
      userId: data.userId,
      otherUserId: data.otherUserId,
    });

    if (data.limit) {
      params.set("limit", String(data.limit));
    }

    return apiFetch<{ data: DirectMessage[] }>(
      `/messages/conversation?${params.toString()}`,
    );
  },

  listInbox(userId: string) {
    return apiFetch<{ data: DirectConversationSummary[] }>(
      `/messages/inbox/${userId}`,
    );
  },
};
