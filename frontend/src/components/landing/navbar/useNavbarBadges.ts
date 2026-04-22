"use client";

// React-query polling + derived counts that drive every badge on the
// logged-in navbar (unread notifications, unread DMs, pending org
// join requests, incoming friend requests). All queries are keyed by
// `user.id` so they don't bleed across accounts after sign-out.

import { useQuery } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { notificationsApi, type BackendNotification } from "@/lib/api";
import { messagesApi, type DirectConversationSummary } from "@/lib/api/messages";
import { organizationsApi } from "@/lib/api/organizations";
import { useFriendships } from "@/hooks/useFriendships";
import { logError } from "@/lib/logger";
import type { BackendUser } from "@/lib/api";

export function useNavbarBadges(user: BackendUser | null) {
  const pathname = usePathname();

  const { data: notificationsData = [] } = useQuery<BackendNotification[]>({
    queryKey: ["notifications", user?.id],
    queryFn: async () => {
      try {
        const notifications = await notificationsApi.list();
        return notifications.filter((n) => !n.isRead);
      } catch (error) {
        logError("Failed to fetch notifications:", error);
        return [];
      }
    },
    refetchInterval: 8000,
    enabled: !!user?.id,
    staleTime: 0,
  });

  const { data: conversationsData = [] } = useQuery<DirectConversationSummary[]>({
    queryKey: ["conversations", user?.id],
    queryFn: async () => {
      try {
        const response = await messagesApi.listInbox(user?.id || "");
        return response.data || [];
      } catch (error) {
        logError("Failed to fetch conversations:", error);
        return [];
      }
    },
    refetchInterval: 5000,
    enabled: !!user?.id,
    staleTime: 0,
  });

  const { data: orgRequests = [] } = useQuery({
    queryKey: ["orgRequests", user?.id],
    queryFn: async () => {
      try {
        if (!user?.isOrganizer) return [];
        return await organizationsApi.getMyOrgRequests();
      } catch (error) {
        logError("Failed to fetch org requests:", error);
        return [];
      }
    },
    refetchInterval: 8000,
    enabled: !!user?.id && user?.isOrganizer,
    staleTime: 0,
  });

  const { pendingRequests } = useFriendships(undefined, user?.id);
  const incomingRequests = pendingRequests.filter((r) => r.receiverId === user?.id);

  // Hide the DM/org-request badges when the viewer is already on those
  // pages — otherwise the counter feels stale while they're reading.
  const isOnMessagesPage = pathname === "/messages" || pathname.startsWith("/messages/");
  const isOnOrgDashboard = pathname === "/dashboard/org" || pathname.startsWith("/dashboard/org/");

  const unreadCount = notificationsData.length;
  const unreadMessageCount = isOnMessagesPage
    ? 0
    : conversationsData.filter((c) => c.lastMessage && c.lastMessage.senderId !== user?.id).length;
  const pendingOrgRequestCount = isOnOrgDashboard ? 0 : orgRequests.length;
  const incomingFriendRequestCount = incomingRequests.length;

  return {
    notifications: notificationsData,
    unreadCount,
    unreadMessageCount,
    pendingOrgRequestCount,
    incomingFriendRequestCount,
    isOnMessagesPage,
    isOnOrgDashboard,
  };
}
