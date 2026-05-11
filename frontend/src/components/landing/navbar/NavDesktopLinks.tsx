"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { BackendUser } from "@/lib/api";

type Props = {
  user: BackendUser | null;
  pendingOrgRequestCount: number;
  isOnOrgDashboard: boolean;
};

export function NavDesktopLinks({ user, pendingOrgRequestCount, isOnOrgDashboard }: Props) {
  const pathname = usePathname();
  const isActive = (href: string) => pathname.startsWith(href);

  const linkClass = (href: string) =>
    `text-[11px] font-semibold uppercase tracking-widest transition-colors ${
      isActive(href) ? "text-white" : "text-[#8a8fa8] hover:text-white"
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
        Discover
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
    </div>
  );
}
