"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, CheckCheck, Loader2, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { notificationsApi, type BackendNotification } from "@/lib/api";
import { useNotificationSocket, type NotificationPayload } from "@/hooks/useNotificationSocket";

const Navbar = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { user, signOut } = useAuth();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [markAllLoading, setMarkAllLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<BackendNotification[]>([]);

  // Real-time WebSocket notifications
  const handleRealtimeNotification = useCallback(
    (payload: NotificationPayload) => {
      const incoming: BackendNotification = {
        id: payload.id,
        userId: payload.userId,
        type: payload.type,
        title: payload.title,
        message: payload.message,
        metadata: payload.metadata ?? null,
        isRead: payload.isRead,
        createdAt: payload.createdAt,
      };
      setNotifications((prev) => [incoming, ...prev].slice(0, 12));
      setUnreadCount((prev) => prev + 1);
    },
    [],
  );

  useNotificationSocket(user?.id, handleRealtimeNotification);

  const links = [
    { label: "Discover", path: "/events" },
    ...(user
      ? [
          { label: "My Events", path: "/dashboard" },
          { label: "Messages", path: "/messages" },
          { label: "Profile", path: "/profile" },
          { label: "Organisations", path: "/dashboard/org" },
        ]
      : []),
  ];

  const isActive = (path: string) => pathname === path;

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    let cancelled = false;

    const refreshNotifications = async () => {
      try {
        const [list, unread] = await Promise.all([
          notificationsApi.list({ userId: user.id, page: 1, limit: 8 }),
          notificationsApi.unreadCount(user.id),
        ]);

        if (cancelled) return;

        setNotifications(list.data);
        setUnreadCount(unread.unreadCount);
      } catch {
        if (!cancelled) {
          setNotifications([]);
          setUnreadCount(0);
        }
      }
    };

    void refreshNotifications();
    const intervalId = window.setInterval(refreshNotifications, 8000);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [user]);

  const openNotifications = async () => {
    if (!user) {
      router.push("/login");
      return;
    }

    const next = !notificationsOpen;
    setNotificationsOpen(next);
    if (!next) {
      return;
    }

    setNotificationsLoading(true);
    try {
      const list = await notificationsApi.list({
        userId: user.id,
        page: 1,
        limit: 12,
      });
      setNotifications(list.data);
      setUnreadCount(list.meta.unreadCount);
    } catch {
      setNotifications([]);
      setUnreadCount(0);
    } finally {
      setNotificationsLoading(false);
    }
  };

  const handleNotificationClick = async (notification: BackendNotification) => {
    if (!user) return;

    if (!notification.isRead) {
      try {
        await notificationsApi.markRead(notification.id, user.id);
        setNotifications((prev) =>
          prev.map((entry) =>
            entry.id === notification.id ? { ...entry, isRead: true } : entry,
          ),
        );
        setUnreadCount((prev) => Math.max(prev - 1, 0));
      } catch {
        // no-op
      }
    }

    const kind = notification.metadata?.kind;
    const fromUserId =
      typeof notification.metadata?.fromUserId === "string"
        ? notification.metadata.fromUserId
        : null;

    if (kind === "DIRECT_MESSAGE" && fromUserId) {
      router.push(`/messages?userId=${fromUserId}`);
    }

    setNotificationsOpen(false);
  };

  const handleMarkAllRead = async () => {
    if (!user) return;

    setMarkAllLoading(true);
    try {
      await notificationsApi.markAllRead(user.id);
      setNotifications((prev) => prev.map((entry) => ({ ...entry, isRead: true })));
      setUnreadCount(0);
    } finally {
      setMarkAllLoading(false);
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
      <div className="container mx-auto flex items-center justify-between h-14 px-4">
        <Link href="/" className="text-sm font-extrabold tracking-tight cursor-pointer">
          Ubook
        </Link>

        <div className="hidden md:flex items-center gap-6">
          {links.map((link) => (
            <Link
              key={link.path}
              href={link.path}
              className={`text-sm transition-colors ${
                isActive(link.path)
                  ? "text-foreground font-medium"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-2">
          {user ? (
            <>
              <div className="relative">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => void openNotifications()}
                  className="relative"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-red-500 text-white text-[10px] leading-4 text-center">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </Button>

                {notificationsOpen && (
                  <div className="absolute right-0 mt-2 w-80 max-w-[90vw] rounded-lg border border-border bg-card shadow-xl z-50">
                    <div className="px-3 py-2 border-b border-border flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold">Notifications</p>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-xs"
                        onClick={() => void handleMarkAllRead()}
                        disabled={markAllLoading || unreadCount === 0}
                      >
                        {markAllLoading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <CheckCheck className="w-3.5 h-3.5" />
                        )}
                        Mark all read
                      </Button>
                    </div>

                    <div className="max-h-80 overflow-y-auto">
                      {notificationsLoading ? (
                        <div className="py-6 flex items-center justify-center text-muted-foreground">
                          <Loader2 className="w-4 h-4 animate-spin" />
                        </div>
                      ) : notifications.length === 0 ? (
                        <p className="px-3 py-5 text-sm text-muted-foreground text-center">
                          No notifications yet.
                        </p>
                      ) : (
                        notifications.map((notification) => (
                          <button
                            key={notification.id}
                            type="button"
                            onClick={() => void handleNotificationClick(notification)}
                            className={`w-full text-left px-3 py-2 border-b border-border/60 hover:bg-muted/50 transition-colors ${
                              notification.isRead ? "bg-transparent" : "bg-muted/40"
                            }`}
                          >
                            <p className="text-sm font-medium truncate">{notification.title}</p>
                            <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                              {notification.message}
                            </p>
                            <p className="text-[10px] text-muted-foreground mt-1">
                              {new Date(notification.createdAt).toLocaleString("en-US", {
                                month: "short",
                                day: "numeric",
                                hour: "numeric",
                                minute: "2-digit",
                              })}
                            </p>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <Button variant="ghost" size="sm" onClick={() => router.push("/profile") }>
                Profile
              </Button>
              <Button variant="ghost" size="sm" onClick={() => router.push("/dashboard") }>
                Dashboard
              </Button>
              <Button variant="outline" size="sm" onClick={signOut}>
                Log out
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={() => router.push("/login") }>
                Sign In
              </Button>
              <Button variant="default" size="sm" onClick={() => router.push("/signup") }>
                Get Started
              </Button>
            </>
          )}
        </div>

        <button className="md:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-background px-4 py-4 space-y-1">
          {links.map((link) => (
            <Link
              key={link.path}
              href={link.path}
              onClick={() => setMobileOpen(false)}
              className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActive(link.path)
                  ? "text-foreground font-medium bg-muted"
                  : "text-muted-foreground hover:bg-muted"
              }`}
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-border flex gap-2">
            {user ? (
              <>
                <Button variant="ghost" size="sm" className="flex-1" onClick={() => { router.push("/messages"); setMobileOpen(false); }}>
                  Messages
                </Button>
                <Button variant="ghost" size="sm" className="flex-1" onClick={() => { router.push("/profile"); setMobileOpen(false); }}>
                  Profile
                </Button>
                <Button variant="outline" size="sm" className="flex-1" onClick={signOut}>
                  Log out
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" size="sm" className="flex-1" onClick={() => { router.push("/login"); setMobileOpen(false); }}>
                  Sign In
                </Button>
                <Button variant="default" size="sm" className="flex-1" onClick={() => { router.push("/signup"); setMobileOpen(false); }}>
                  Get Started
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
