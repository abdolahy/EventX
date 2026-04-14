"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Menu, X, LogOut, User, LayoutDashboard, Bell, ChevronDown } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter, usePathname } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { notificationsApi } from "@/lib/api";
import { toast } from "sonner";

const NavbarLoggedIn = () => {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Fetch unread notifications
  const { data: notificationsData = [] } = useQuery({
    queryKey: ["notifications", user?.id],
    queryFn: async () => {
      try {
        const notifications = await notificationsApi.list();
        return Array.isArray(notifications) ? notifications.filter((n: any) => !n.isRead) : [];
      } catch (error) {
        console.error('Failed to fetch notifications:', error);
        return [];
      }
    },
    refetchInterval: 8000,
    enabled: !!user, // Only fetch if user is authenticated
  });

  const unreadCount = notificationsData?.length ?? 0;

  const handleMarkNotificationRead = async (notificationId: string) => {
    try {
      await notificationsApi.markRead(notificationId);
      // Refetch notifications to update the UI
      await queryClient.refetchQueries({ queryKey: ["notifications", user?.id] });
      toast.success("Notification marked as read");
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
      toast.error("Failed to mark notification as read");
    }
  };

  const isActive = (href: string) => pathname.startsWith(href);

  const dashboardHref =
    user?.role === "SUPER_ADMIN"
      ? "/admin"
      : user?.isOrganizer
        ? "/dashboard/org"
        : "/dashboard/bookings";
  const dashboardLabel =
    user?.role === "SUPER_ADMIN"
      ? "Admin Panel"
      : user?.isOrganizer
        ? "Dashboard"
        : "My Bookings";

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[var(--color-bg)]/90 backdrop-blur-xl border-b border-[var(--color-border)]/40"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-strong)] flex items-center justify-center">
              <span className="text-lg font-bold text-[var(--color-accent-contrast)]">U</span>
            </div>
            <div className="min-w-0">
              <span
                className="text-xl font-bold text-[var(--color-text)] tracking-tight block"
                style={{ fontFamily: "var(--font-heading), serif" }}
              >
                Ubook
              </span>
              <span className="text-[10px] uppercase tracking-[0.15em] text-[var(--color-text-muted)] hidden sm:block">
                Premium event platform
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-7">
            <Link
              href="/events"
              className={`text-sm font-medium transition-colors ${
                isActive("/events") && !isActive("/dashboard")
                  ? "text-[var(--color-accent)]"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-accent)]"
              }`}
            >
              Events
            </Link>
            <Link
              href="/organizations"
              className={`text-sm font-medium transition-colors ${
                isActive("/organizations")
                  ? "text-[var(--color-accent)]"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-accent)]"
              }`}
            >
              Organizations
            </Link>
            {/* My Bookings link for organizers */}
            {user?.isOrganizer && (
              <Link
                href="/dashboard/bookings"
                className={`text-sm font-medium transition-colors ${
                  isActive("/dashboard/bookings")
                    ? "text-[var(--color-accent)]"
                    : "text-[var(--color-text-muted)] hover:text-[var(--color-accent)]"
                }`}
              >
                My Bookings
              </Link>
            )}
            <Link
              href={dashboardHref}
              className={`text-sm font-medium transition-colors ${
                isActive("/dashboard") || isActive("/admin")
                  ? "text-[var(--color-accent)]"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-accent)]"
              }`}
            >
              {dashboardLabel}
            </Link>
            <Link
              href="/messages"
              className={`text-sm font-medium transition-colors ${
                isActive("/messages")
                  ? "text-[var(--color-accent)]"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-accent)]"
              }`}
            >
              Messages
            </Link>
          </div>

          {/* Desktop Right Actions */}
          <div className="hidden md:flex items-center gap-3">
            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="relative p-2 text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors rounded-xl hover:bg-[var(--color-surface-soft)]"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-0 right-0 h-5 w-5 bg-[var(--color-danger)] rounded-full flex items-center justify-center text-xs font-bold text-white">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto surface rounded-2xl shadow-lg z-50">
                  {notificationsData && notificationsData.length > 0 ? (
                    <div className="divide-y divide-[var(--color-border)]">
                      {notificationsData.map((notification: any) => (
                        <button
                          key={notification.id}
                          onClick={() => handleMarkNotificationRead(notification.id)}
                          className="w-full text-left px-4 py-3 hover:bg-[var(--color-surface-soft)] transition-colors first:rounded-t-2xl last:rounded-b-2xl"
                        >
                          <p className="text-sm font-medium text-[var(--color-text)] line-clamp-2">{notification.title}</p>
                          <p className="text-xs text-[var(--color-text-muted)] mt-1 line-clamp-2">{notification.message}</p>
                          <p className="text-xs text-[var(--color-text-muted)]/60 mt-2">
                            {new Date(notification.createdAt).toLocaleString()}
                          </p>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="px-4 py-6 text-center">
                      <Bell className="h-8 w-8 text-[var(--color-text-muted)]/40 mx-auto mb-2" />
                      <p className="text-sm text-[var(--color-text-muted)]">No new notifications</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-[var(--color-border)] text-[var(--color-text)] hover:bg-[var(--color-surface-soft)] transition-colors text-sm font-medium"
              >
                <div className="h-6 w-6 rounded-full bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-strong)] flex items-center justify-center text-xs font-bold text-[var(--color-accent-contrast)]">
                  {user?.firstName?.[0]?.toUpperCase() || "U"}
                </div>
                <span className="hidden sm:inline">{user?.firstName || "User"}</span>
                <ChevronDown className="h-4 w-4 text-[var(--color-text-muted)]" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-48 surface rounded-2xl shadow-lg overflow-hidden">
                  <Link
                    href="/profile"
                    className="flex items-center gap-3 px-4 py-3 text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-soft)] transition-colors"
                    onClick={() => setProfileOpen(false)}
                  >
                    <User className="h-4 w-4" />
                    <span className="text-sm">My Profile</span>
                  </Link>
                  {user?.isOrganizer && (
                    <Link
                      href="/dashboard/org"
                      className="flex items-center gap-3 px-4 py-3 text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-soft)] transition-colors border-t border-[var(--color-border)]"
                      onClick={() => setProfileOpen(false)}
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      <span className="text-sm">Org Dashboard</span>
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      signOut();
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-[var(--color-danger)] hover:bg-[var(--color-surface-soft)] transition-colors border-t border-[var(--color-border)] text-sm"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 bg-[var(--color-bg)]/95 backdrop-blur-xl border-t border-[var(--color-border)]/40">
            <div className="px-4 py-6 space-y-4">
              <Link
                href="/events"
                className="block px-3 py-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-soft)] rounded-xl transition-colors font-medium"
                onClick={() => setMobileOpen(false)}
              >
                Events
              </Link>
              <Link
                href="/organizations"
                className="block px-3 py-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-soft)] rounded-xl transition-colors font-medium"
                onClick={() => setMobileOpen(false)}
              >
                Organizations
              </Link>
              {user?.isOrganizer && (
                <Link
                  href="/dashboard/bookings"
                  className="block px-3 py-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-soft)] rounded-xl transition-colors font-medium"
                  onClick={() => setMobileOpen(false)}
                >
                  My Bookings
                </Link>
              )}
              <Link
                href={dashboardHref}
                className="block px-3 py-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-soft)] rounded-xl transition-colors font-medium"
                onClick={() => setMobileOpen(false)}
              >
                {dashboardLabel}
              </Link>
              <Link
                href="/messages"
                className="block px-3 py-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-soft)] rounded-xl transition-colors font-medium"
                onClick={() => setMobileOpen(false)}
              >
                Messages
              </Link>
              {unreadCount > 0 && (
                <div className="bg-[var(--color-danger)]/10 border border-[var(--color-danger)]/20 rounded-xl p-3">
                  <p className="text-xs font-medium text-[var(--color-danger)] mb-2">Notifications ({unreadCount})</p>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {notificationsData?.slice(0, 3).map((notification: any) => (
                      <div key={notification.id} className="text-xs text-[var(--color-text-muted)] break-words">
                        {notification.title}: {notification.message}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div className="pt-4 space-y-3 border-t border-[var(--color-border)]/40">
                <Link
                  href="/profile"
                  className="block px-3 py-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-soft)] rounded-xl transition-colors font-medium"
                  onClick={() => setMobileOpen(false)}
                >
                  My Profile
                </Link>
                {user?.isOrganizer && (
                  <Link
                    href="/dashboard/org"
                    className="block px-3 py-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-soft)] rounded-xl transition-colors font-medium"
                    onClick={() => setMobileOpen(false)}
                  >
                    Org Dashboard
                  </Link>
                )}
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    signOut();
                  }}
                  className="w-full h-10 rounded-full border border-[var(--color-border)] text-[var(--color-text)] text-sm font-semibold hover:bg-[var(--color-surface-soft)] transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default NavbarLoggedIn;
