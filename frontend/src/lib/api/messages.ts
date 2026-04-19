// Direct messaging endpoints. All DMs now flow through the friends
// controller: `/friends/:friendId/messages` for per-friend threads and
// `/friends/conversations` for the inbox. Realtime delivery happens
// over the chat-service WebSocket; this module handles REST fallbacks.

import { apiFetch } from "./client";
import type {
  DirectConversationSummary,
  DirectMessage,
} from "./types";

export type { DirectConversationSummary };

export const messagesApi = {
  send(data: { senderId: string; receiverId: string; content: string }) {
    return apiFetch<DirectMessage>(`/friends/${data.receiverId}/messages`, {
      method: "POST",
      body: JSON.stringify({ content: data.content }),
    });
  },

  listConversation(data: {
    userId: string;
    otherUserId: string;
    limit?: number;
  }) {
    const params = new URLSearchParams();
    if (data.limit) {
      params.set("limit", String(data.limit));
    }
    const qs = params.toString();
    return apiFetch<{ conversationId: string | null; messages: DirectMessage[] }>(
      `/friends/${data.otherUserId}/messages${qs ? `?${qs}` : ""}`,
    );
  },

  listInbox(_userId: string) {
    return apiFetch<{ data: DirectConversationSummary[] }>(
      `/friends/conversations`,
    );
  },
};
