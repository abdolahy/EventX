"use client";

// Bell icon + unread-notifications dropdown used in the logged-in
// navbar. Clicking a notification marks it read via the parent-supplied
// handler, which refetches the list.

import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { useRef } from "react";
import type { BackendNotification } from "@/lib/api";
import { useOutsideClick } from "@/hooks/useOutsideClick";

type Props = {
  open: boolean;
  onToggle: () => void;
  onClose?: () => void;
  notifications: BackendNotification[];
  unreadCount: number;
  onMarkRead: (id: string) => void;
};

export function NotificationsDropdown({ open, onToggle, onClose, notifications, unreadCount, onMarkRead }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useOutsideClick(ref, () => onClose?.(), open && !!onClose);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={onToggle}
        className="relative p-2 text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors rounded-xl hover:bg-[var(--color-surface-soft)]"
      >
        <iconRegistry.bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 h-5 w-5 bg-[var(--color-danger)] rounded-full flex items-center justify-center text-xs font-bold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto surface rounded-2xl shadow-lg z-50">
          {notifications.length > 0 ? (
            <div className="divide-y divide-[var(--color-border)]">
              {notifications.map((notification) => (
                <button
                  key={notification.id}
                  onClick={() => onMarkRead(notification.id)}
                  className="w-full text-left px-4 py-3 hover:bg-[var(--color-surface-soft)] transition-colors first:rounded-t-2xl last:rounded-b-2xl"
                >
                  <p className="text-sm font-medium text-[var(--color-text)] line-clamp-2">
                    {notification.title}
                  </p>
                  <p className="text-xs text-[var(--color-text-muted)] mt-1 line-clamp-2">
                    {notification.message}
                  </p>
                  <p className="text-xs text-[var(--color-text-muted)]/60 mt-2">
                    {new Date(notification.createdAt).toLocaleString()}
                  </p>
                </button>
              ))}
            </div>
          ) : (
            <div className="px-4 py-6 text-center">
              <iconRegistry.bell className="h-8 w-8 text-[var(--color-text-muted)]/40 mx-auto mb-2" />
              <p className="text-sm text-[var(--color-text-muted)]">No new notifications</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
