"use client";

// Desktop link strip inside the logged-in navbar. The Dashboard entry
// is only shown to organizers; badges for pending org requests and
// unread DMs float above their respective links.

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { BackendUser } from "@/lib/api";

type Props = {
  user: BackendUser | null;
  pendingOrgRequestCount: number;
  unreadMessageCount: number;
  isOnOrgDashboard: boolean;
  isOnMessagesPage: boolean;
};

export function NavDesktopLinks({
  user,
  pendingOrgRequestCount,
  unreadMessageCount,
  isOnOrgDashboard,
  isOnMessagesPage,
}: Props) {
  const pathname = usePathname();
  const isActive = (href: string) => pathname.startsWith(href);

  const linkClass = (href: string) =>
    `text-sm font-medium transition-colors ${
      isActive(href)
        ? "text-[var(--color-accent)]"
        : "text-[var(--color-text-muted)] hover:text-[var(--color-accent)]"
    }`;

  return (
    <div className="hidden md:flex items-center gap-6">
      <Link href="/events" className={linkClass("/events")} prefetch={true}>
        Events
      </Link>
      <Link href="/dashboard/bookings" className={linkClass("/dashboard/bookings")} prefetch={true}>
        My Bookings
      </Link>
      <Link href="/organizations" className={linkClass("/organizations")} prefetch={true}>
        Organizations
      </Link>
      {user?.isOrganizer && user?.role !== "SUPER_ADMIN" && (
        <Link href="/dashboard/org" className={`${linkClass("/dashboard")} relative`} prefetch={true}>
          Dashboard
          {pendingOrgRequestCount > 0 && !isOnOrgDashboard && (
            <span className="absolute -top-1.5 -right-2.5 h-4 w-4 bg-rose-500 rounded-full flex items-center justify-center text-[10px] font-bold text-white">
              {pendingOrgRequestCount > 9 ? "9+" : pendingOrgRequestCount}
            </span>
          )}
        </Link>
      )}
      <Link href="/messages" className={`${linkClass("/messages")} relative`} prefetch={true}>
        Messages
        {unreadMessageCount > 0 && !isOnMessagesPage && (
          <span className="absolute -top-1.5 -right-2.5 h-4 w-4 bg-[var(--color-accent)] rounded-full flex items-center justify-center text-[10px] font-bold text-[var(--color-accent-contrast)]">
            {unreadMessageCount > 9 ? "9+" : unreadMessageCount}
          </span>
        )}
      </Link>
    </div>
  );
}
