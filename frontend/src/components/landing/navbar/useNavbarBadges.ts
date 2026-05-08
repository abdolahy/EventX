"use client";

import { useQuery } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { notificationsApi, type BackendNotification } from "@/lib/api";
import { messagesApi, type DirectConversationSummary } from "@/lib/api/messages";
import { organizationsApi } from "@/lib/api/organizations";
import { useFriendships } from "@/hooks/useFriendships";
import { logError } from "@/lib/logger";
import type { BackendUser } from "@/lib/api";

// Poll intervals: fast enough to feel live, slow enough not to hammer the server.
const NOTIFICATION_INTERVAL = 30_000;
const MESSAGES_INTERVAL = 30_000;
const ORG_REQUESTS_INTERVAL = 30_000;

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
    refetchInterval: NOTIFICATION_INTERVAL,
    staleTime: NOTIFICATION_INTERVAL - 5_000,
    enabled: !!user?.id,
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
    refetchInterval: MESSAGES_INTERVAL,
    staleTime: MESSAGES_INTERVAL - 5_000,
    enabled: !!user?.id,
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
    refetchInterval: ORG_REQUESTS_INTERVAL,
    staleTime: ORG_REQUESTS_INTERVAL - 5_000,
    enabled: !!user?.id && user?.isOrganizer,
  });

  const { pendingRequests } = useFriendships(undefined, user?.id);
  const incomingRequests = pendingRequests.filter((r) => r.receiverId === user?.id);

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
