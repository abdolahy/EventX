"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Menu, X, Zap, LogOut, User, MessageSquare, LayoutDashboard, Bell, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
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
        scrolled ? "bg-[#0A0F1C]/90 backdrop-blur-lg border-b border-white/10" : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[#FFD700] to-[#FF6B35] flex items-center justify-center">
              <Zap className="h-5 w-5 text-[#0A0F1C]" />
            </div>
            <span className="text-xl font-bold text-white tracking-tight">Eventix</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {/* Events link visible to all users including organizers */}
            <Link
              href="/events"
              className={`text-sm font-medium transition-colors ${
                isActive("/events") && !isActive("/dashboard")
                  ? "text-[#FFD700]"
                      : "text-white/70 hover:text-white"
                  }`}
                >
                  Events
                </Link>
                <Link
                  href="/organizations"
                  className={`text-sm font-medium transition-colors ${
                    isActive("/organizations")
                      ? "text-[#FFD700]"
                      : "text-white/70 hover:text-white"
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
                    ? "text-[#FFD700]"
                    : "text-white/70 hover:text-white"
                }`}
              >
                My Bookings
              </Link>
            )}
            <Link
              href={dashboardHref}
              className={`text-sm font-medium transition-colors ${
                isActive("/dashboard") || isActive("/admin")
                  ? "text-[#FFD700]"
                  : "text-white/70 hover:text-white"
              }`}
            >
              {dashboardLabel}
            </Link>
            <Link
              href="/messages"
              className={`text-sm font-medium transition-colors ${
                isActive("/messages")
                  ? "text-[#FFD700]"
                  : "text-white/70 hover:text-white"
              }`}
            >
              Messages
            </Link>
          </div>

          {/* Desktop Right Actions */}
          <div className="hidden md:flex items-center gap-4">
            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="relative p-2 text-white/70 hover:text-white transition-colors"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-0 right-0 h-5 w-5 bg-red-500 rounded-full flex items-center justify-center text-xs font-bold text-white">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto bg-[#0A0F1C]/95 backdrop-blur-lg border border-white/10 rounded-lg shadow-lg z-50">
                  {notificationsData && notificationsData.length > 0 ? (
                    <div className="divide-y divide-white/10">
                      {notificationsData.map((notification: any) => (
                        <button
                          key={notification.id}
                          onClick={() => handleMarkNotificationRead(notification.id)}
                          className="w-full text-left px-4 py-3 hover:bg-white/5 transition-colors"
                        >
                          <p className="text-sm font-medium text-white line-clamp-2">{notification.title}</p>
                          <p className="text-xs text-white/60 mt-1 line-clamp-2">{notification.message}</p>
                          <p className="text-xs text-white/40 mt-2">
                            {new Date(notification.createdAt).toLocaleString()}
                          </p>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="px-4 py-6 text-center">
                      <Bell className="h-8 w-8 text-white/30 mx-auto mb-2" />
                      <p className="text-sm text-white/60">No new notifications</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/20 text-white hover:bg-white/10 transition-colors text-sm font-medium"
              >
                <div className="h-6 w-6 rounded-full bg-gradient-to-br from-[#FFD700] to-[#FF6B35] flex items-center justify-center text-xs text-[#0A0F1C]">
                  {user?.firstName?.[0]?.toUpperCase() || "U"}
                </div>
                <span className="hidden sm:inline">{user?.firstName || "User"}</span>
                <ChevronDown className="h-4 w-4" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-[#0A0F1C]/95 backdrop-blur-lg border border-white/10 rounded-lg shadow-lg overflow-hidden">
                  <Link
                    href="/profile"
                    className="flex items-center gap-3 px-4 py-3 text-white/70 hover:text-white hover:bg-white/5 transition-colors"
                    onClick={() => setProfileOpen(false)}
                  >
                    <User className="h-4 w-4" />
                    <span className="text-sm">My Profile</span>
                  </Link>
                  {user?.isOrganizer && (
                    <Link
                      href="/dashboard/org"
                      className="flex items-center gap-3 px-4 py-3 text-white/70 hover:text-white hover:bg-white/5 transition-colors border-t border-white/10"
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
                    className="w-full flex items-center gap-3 px-4 py-3 text-white/70 hover:text-white hover:bg-white/5 transition-colors border-t border-white/10 text-sm"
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
            className="md:hidden p-2 text-white/70 hover:text-white"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 bg-[#0A0F1C]/95 backdrop-blur-lg border-t border-white/10">
            <div className="px-4 py-6 space-y-4">
              {/* Events link visible to all users including organizers */}
              <Link
                href="/events"
                className="block px-3 py-2 text-white/70 hover:text-white hover:bg-white/5 rounded-lg transition-colors font-medium"
                onClick={() => setMobileOpen(false)}
              >
                Events
              </Link>
              <Link
                href="/organizations"
                className="block px-3 py-2 text-white/70 hover:text-white hover:bg-white/5 rounded-lg transition-colors font-medium"
                onClick={() => setMobileOpen(false)}
              >
                Organizations
              </Link>
              {/* My Bookings for organizers */}
              {user?.isOrganizer && (
                <Link
                  href="/dashboard/bookings"
                  className="block px-3 py-2 text-white/70 hover:text-white hover:bg-white/5 rounded-lg transition-colors font-medium"
                  onClick={() => setMobileOpen(false)}
                >
                  My Bookings
                </Link>
              )}
              <Link
                href={dashboardHref}
                className="block px-3 py-2 text-white/70 hover:text-white hover:bg-white/5 rounded-lg transition-colors font-medium"
                onClick={() => setMobileOpen(false)}
              >
                {dashboardLabel}
              </Link>
              <Link
                href="/messages"
                className="block px-3 py-2 text-white/70 hover:text-white hover:bg-white/5 rounded-lg transition-colors font-medium"
                onClick={() => setMobileOpen(false)}
              >
                Messages
              </Link>
              {unreadCount > 0 && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                  <p className="text-xs font-medium text-red-400 mb-2">Notifications ({unreadCount})</p>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {notificationsData?.slice(0, 3).map((notification: any) => (
                      <div key={notification.id} className="text-xs text-white/70 break-words">
                        {notification.title}: {notification.message}
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div className="pt-4 space-y-3 border-t border-white/10">
                <Link
                  href="/profile"
                  className="block px-3 py-2 text-white/70 hover:text-white hover:bg-white/5 rounded-lg transition-colors font-medium"
                  onClick={() => setMobileOpen(false)}
                >
                  My Profile
                </Link>
                {user?.isOrganizer && (
                  <Link
                    href="/dashboard/org"
                    className="block px-3 py-2 text-white/70 hover:text-white hover:bg-white/5 rounded-lg transition-colors font-medium"
                    onClick={() => setMobileOpen(false)}
                  >
                    Org Dashboard
                  </Link>
                )}
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setMobileOpen(false);
                    signOut();
                  }}
                  className="w-full border-white/20 text-white hover:bg-white/10 rounded-full"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default NavbarLoggedIn;
