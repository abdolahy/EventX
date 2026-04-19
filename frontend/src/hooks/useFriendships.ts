"use client";

import { useState, useCallback, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { friendsApi, type Friend, type FriendshipRequest } from "@/lib/api";
import { toast } from "sonner";

export type FriendshipStatus = "friends" | "pending" | "received_pending" | "none";

interface UseFriendshipsReturn {
  friends: Friend[];
  pendingRequests: FriendshipRequest[];
  friendshipStatus: FriendshipStatus;
  loading: boolean;
  error: string | null;
  
  // Actions
  loadFriends: () => Promise<void>;
  loadPendingRequests: () => Promise<void>;
  checkFriendshipStatus: (userId: string, pendingReqs?: FriendshipRequest[]) => FriendshipStatus;
  
  // Mutations
  sendFriendRequest: (receiverId: string) => Promise<void>;
  acceptFriendRequest: (friendshipId: string) => Promise<void>;
  rejectFriendRequest: (friendshipId: string) => Promise<void>;
  removeFriend: (friendId: string) => Promise<void>;
}

export function useFriendships(targetUserId?: string, currentUserId?: string): UseFriendshipsReturn {
  const queryClient = useQueryClient();
  const [friends, setFriends] = useState<Friend[]>([]);
  const [pendingRequests, setPendingRequests] = useState<FriendshipRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load friends list
  const loadFriends = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await friendsApi.getFriends();
      if (Array.isArray(data)) {
        setFriends(data);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load friends";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  // Load pending friend requests
  const loadPendingRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await friendsApi.getPendingRequests();
      if (Array.isArray(data)) {
        setPendingRequests(data);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load pending requests";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  // Check friendship status with another user
  const checkFriendshipStatus = useCallback(
    (userId: string, pendingReqs?: FriendshipRequest[]): FriendshipStatus => {
      if (!userId) return "none";

      const reqs = pendingReqs || pendingRequests;

      // Check if already friends
      const isFriend = friends.some((f) => f.friend.id === userId);
      if (isFriend) return "friends";

      // Check if pending request sent
      const sentPending = reqs.some((r) => r.receiverId === userId && r.status === "PENDING");
      if (sentPending) return "pending";

      // Check if pending request received
      const receivedPending = reqs.some((r) => r.requesterId === userId && r.status === "PENDING");
      if (receivedPending) return "received_pending";

      return "none";
    },
    [friends, pendingRequests]
  );

  // Send friend request
  const sendFriendRequest = useCallback(async (receiverId: string) => {
    try {
      setLoading(true);
      setError(null);
      
      // Send the request
      const newRequest = await friendsApi.sendRequest(receiverId);
      
      // Optimistically update pending requests immediately
      setPendingRequests((prev) => [...prev, newRequest]);
      
      toast.success("Friend request sent!");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to send friend request";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  // Accept friend request
  const acceptFriendRequest = useCallback(async (friendshipId: string) => {
    try {
      setLoading(true);
      setError(null);
      await friendsApi.acceptRequest(friendshipId);
      
      // Reload both lists
      const [friendsData, requestsData] = await Promise.all([
        friendsApi.getFriends(),
        friendsApi.getPendingRequests(),
      ]);
      
      setFriends(friendsData);
      setPendingRequests(requestsData);
      
      toast.success("Friend request accepted!");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to accept friend request";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  // Reject friend request
  const rejectFriendRequest = useCallback(async (friendshipId: string) => {
    try {
      setLoading(true);
      setError(null);
      await friendsApi.rejectRequest(friendshipId);
      
      // Reload pending requests
      const data = await friendsApi.getPendingRequests();
      setPendingRequests(data);
      
      toast.success("Friend request rejected");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to reject friend request";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  // Remove friend
  const removeFriend = useCallback(async (friendId: string) => {
    try {
      setLoading(true);
      setError(null);
      await friendsApi.removeFriend(friendId);

      // Reload friends list
      const data = await friendsApi.getFriends();
      setFriends(data);

      // Invalidate conversations cache so badge updates immediately (issue #41)
      queryClient.invalidateQueries({ queryKey: ["conversations"] });

      toast.success("Friend removed");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to remove friend";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [queryClient]);

  // Load initial data
  useEffect(() => {
    loadFriends();
    loadPendingRequests();
    void friendsApi.pingPresence().catch(() => undefined);
  }, [loadFriends, loadPendingRequests]);

  // Poll for pending requests and friend presence every 8 seconds.
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      void loadPendingRequests();
      void loadFriends();
      void friendsApi.pingPresence().catch(() => undefined);
    }, 8000);
    return () => window.clearInterval(intervalId);
  }, [loadPendingRequests, loadFriends]);

  return {
    friends,
    pendingRequests,
    friendshipStatus: targetUserId && currentUserId 
      ? checkFriendshipStatus(targetUserId) 
      : "none",
    loading,
    error,
    loadFriends,
    loadPendingRequests,
    checkFriendshipStatus,
    sendFriendRequest,
    acceptFriendRequest,
    rejectFriendRequest,
    removeFriend,
  };
}
