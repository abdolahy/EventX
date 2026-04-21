"use client";

// Mobile drawer shown when the hamburger is toggled on. Replicates the
// desktop link set as a vertical stack and folds the logout action into
// the bottom.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import type { BackendNotification, BackendUser } from "@/lib/api";

type Props = {
  user: BackendUser | null;
  unreadCount: number;
  notifications: BackendNotification[];
  onClose: () => void;
  onSignOut: () => void;
};

export function NavMobileDrawer({ user, unreadCount, notifications, onClose, onSignOut }: Props) {
  const router = useRouter();
  const itemClass =
    "block px-3 py-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-soft)] rounded-xl transition-colors font-medium";

  return (
    <div className="md:hidden absolute top-full left-0 right-0 bg-[var(--color-bg)]/95 backdrop-blur-xl border-t border-[var(--color-border)]/40">
      <div className="px-4 py-6 space-y-4">
        <Link href="/events" className={itemClass} onClick={onClose} prefetch={true}>
          Events
        </Link>
        <Link href="/dashboard/bookings" className={itemClass} onClick={onClose} prefetch={true}>
          My Bookings
        </Link>
        <Link href="/organizations" className={itemClass} onClick={onClose} prefetch={true}>
          Organizations
        </Link>
        {user?.isOrganizer && user?.role !== "SUPER_ADMIN" && (
          <Link href="/dashboard/org" className={itemClass} onClick={onClose} prefetch={true}>
            Dashboard
          </Link>
        )}
        <Link href="/messages" className={itemClass} onClick={onClose} prefetch={true}>
          Messages
        </Link>

        {unreadCount > 0 && (
          <div className="bg-[var(--color-danger)]/10 border border-[var(--color-danger)]/20 rounded-xl p-3">
            <p className="text-xs font-medium text-[var(--color-danger)] mb-2">
              Notifications ({unreadCount})
            </p>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {notifications.slice(0, 3).map((n) => (
                <div key={n.id} className="text-xs text-[var(--color-text-muted)] break-words">
                  {n.title}: {n.message}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="pt-4 space-y-3 border-t border-[var(--color-border)]/40">
          <Link href="/profile" className={itemClass} onClick={onClose} prefetch={true}>
            My Profile
          </Link>
          <button
            onClick={() => {
              onClose();
              onSignOut();
              router.push("/");
            }}
            className="w-full h-10 rounded-full border border-[var(--color-border)] text-[var(--color-text)] text-sm font-semibold hover:bg-[var(--color-surface-soft)] transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <iconRegistry.logout className="h-4 w-4" />
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}
