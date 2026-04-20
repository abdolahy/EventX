import { apiFetch } from "./client";

export interface FriendshipRequest {
  id: string;
  requesterId: string;
  receiverId: string;
  status: "PENDING" | "ACCEPTED";
  requester: {
    id: string;
    username: string | null;
    firstName: string;
    lastName: string;
    avatarUrl: string | null;
    email: string;
  };
  receiver: {
    id: string;
    username: string | null;
    firstName: string;
    lastName: string;
    avatarUrl: string | null;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Friend {
  friendshipId: string;
  friend: {
    id: string;
    username: string | null;
    firstName: string;
    lastName: string;
    avatarUrl: string | null;
    email: string;
  };
  connectedAt: string;
  isOnline?: boolean;
}

export const friendsApi = {
  pingPresence() {
    return apiFetch<{ success: boolean; isOnline: boolean }>(
      "/friends/presence/ping",
      { method: "POST" },
    );
  },

  sendRequest(receiverId: string) {
    return apiFetch<FriendshipRequest>("/friends/requests", {
      method: "POST",
      body: JSON.stringify({ receiverId }),
    });
  },

  acceptRequest(friendshipId: string) {
    return apiFetch<FriendshipRequest>(
      `/friends/requests/${friendshipId}/accept`,
      { method: "POST" },
    );
  },

  rejectRequest(friendshipId: string) {
    return apiFetch<{ message: string }>(
      `/friends/requests/${friendshipId}`,
      { method: "DELETE" },
    );
  },

  getPendingRequests() {
    return apiFetch<FriendshipRequest[]>("/friends/requests/pending");
  },

  getFriends() {
    return apiFetch<Friend[]>("/friends");
  },

  removeFriend(friendId: string) {
    return apiFetch<{ message: string }>(`/friends/${friendId}`, {
      method: "DELETE",
    });
  },

  areFriends(userId: string) {
    return apiFetch<{ isFriends: boolean }>(`/friends/check/${userId}`);
  },
};
