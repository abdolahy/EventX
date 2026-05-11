"use client";

import { useQuery } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { notificationsApi, type BackendNotification } from "@/lib/api";
import { organizationsApi } from "@/lib/api/organizations";
import { logError } from "@/lib/logger";
import type { BackendUser } from "@/lib/api";

const NOTIFICATION_INTERVAL = 30_000;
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

  const isOnOrgDashboard = pathname === "/dashboard/org" || pathname.startsWith("/dashboard/org/");

  const unreadCount = notificationsData.length;
  const pendingOrgRequestCount = isOnOrgDashboard ? 0 : orgRequests.length;

  return {
    notifications: notificationsData,
    unreadCount,
    pendingOrgRequestCount,
    isOnOrgDashboard,
  };
}
