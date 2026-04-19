"use client";

// Main navbar shown when a user is authenticated.
//
// Responsibilities: primary site nav, the notifications dropdown
// (polled via react-query every 30s), the profile menu with sign-out,
// and a responsive mobile drawer. Organization owners and admins get
// extra menu entries conditionally based on `user.role`.

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { Menu, X, LogOut, User, Bell, ChevronDown, Users, Check, X as XIcon, UserPlus, Calendar } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { usePathname, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { notificationsApi, type BackendNotification } from "@/lib/api";
import { messagesApi, type DirectConversationSummary } from "@/lib/api/messages";
import { organizationsApi } from "@/lib/api/organizations";
import { logError } from "@/lib/logger";
import { toast } from "sonner";
import { useFriendships } from "@/hooks/useFriendships";
import { getImageUrl } from "@/lib/api/profile";

const NavbarLoggedIn = () => {
  const { user, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [friendsOpen, setFriendsOpen] = useState(false);

  // Load friendships data
  const { friends, pendingRequests, acceptFriendRequest, rejectFriendRequest } = useFriendships();
  // Only show requests sent TO the current user (actionable ones)
  const incomingRequests = pendingRequests.filter((r) => r.receiverId === user?.id);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Fetch unread notifications - only when user.id is available to prevent cache sharing
  const { data: notificationsData = [] } = useQuery<BackendNotification[]>({
    queryKey: ["notifications", user?.id],
    queryFn: async () => {
      try {
        // Use unread-count endpoint for efficiency, or filter list results
        const notifications = await notificationsApi.list();
        return notifications.filter((notification) => !notification.isRead);
      } catch (error) {
        logError("Failed to fetch notifications:", error);
        return [];
      }
    },
    refetchInterval: 8000,
    enabled: !!user?.id, // Only enable when user.id is available
    staleTime: 0, // Always fetch fresh data when component mounts
  });

  // Fetch message conversations for unread count - only when user.id is available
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
    refetchInterval: 5000, // Poll every 5 seconds for new messages
    enabled: !!user?.id, // Only enable when user.id is available
    staleTime: 0, // Always fetch fresh data when component mounts
  });

  // Fetch pending org join requests (for organizers)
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
    refetchInterval: 8000, // Poll every 8 seconds for new requests
    enabled: !!user?.id && user?.isOrganizer, // Only enable when user.id is available
    staleTime: 0, // Always fetch fresh data when component mounts
  });

  const unreadCount = notificationsData?.length ?? 0;
  
  // Count conversations where last message is from peer (not current user) - indicating unread
  // But hide badge when user is actively viewing messages (considered as read)
  const isOnMessagesPage = pathname === "/messages" || pathname.startsWith("/messages/");
  const unreadMessageCount = isOnMessagesPage ? 0 : conversationsData.filter(
    (conv) => conv.lastMessage && conv.lastMessage.senderId !== user?.id
  ).length;

  // Count pending org join requests (hide when on org dashboard)
  const isOnOrgDashboard = pathname === "/dashboard/org" || pathname.startsWith("/dashboard/org/");
  const pendingOrgRequestCount = isOnOrgDashboard ? 0 : orgRequests.length;

  const handleMarkNotificationRead = async (notificationId: string) => {
    try {
      await notificationsApi.markRead(notificationId);
      // Refetch notifications to update the UI
      await queryClient.refetchQueries({ queryKey: ["notifications", user?.id] });
      toast.success("Notification marked as read");
    } catch (error) {
      logError("Failed to mark notification as read:", error);
      toast.error("Failed to mark notification as read");
    }
  };

  const isActive = (href: string) => pathname.startsWith(href);

  const dashboardHref =
    user?.isOrganizer
      ? "/dashboard/org"
      : "/dashboard/bookings";
  const dashboardLabel =
    user?.isOrganizer ? "Dashboard" : "My Bookings";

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
          <Link href="/" className="flex items-center group">
            <span
              className="text-xl font-bold text-[var(--color-text)] tracking-tight block"
              style={{ fontFamily: "var(--font-heading), serif" }}
            >
              Evento
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              href="/events"
              className={`text-sm font-medium transition-colors ${
                isActive("/events")
                  ? "text-[var(--color-accent)]"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-accent)]"
              }`}
            >
              Events
            </Link>
            {/* My Bookings link for all users */}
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
            {/* Organizations link for all users */}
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
            {/* Dashboard link - only for organizers (hidden for regular users and SUPER_ADMIN) */}
            {user?.isOrganizer && user?.role !== "SUPER_ADMIN" && (
              <Link
                href="/dashboard/org"
                className={`text-sm font-medium transition-colors relative ${
                  isActive("/dashboard")
                    ? "text-[var(--color-accent)]"
                    : "text-[var(--color-text-muted)] hover:text-[var(--color-accent)]"
                }`}
              >
                Dashboard
                {pendingOrgRequestCount > 0 && !isOnOrgDashboard && (
                  <span className="absolute -top-1.5 -right-2.5 h-4 w-4 bg-rose-500 rounded-full flex items-center justify-center text-[10px] font-bold text-white">
                    {pendingOrgRequestCount > 9 ? "9+" : pendingOrgRequestCount}
                  </span>
                )}
              </Link>
            )}
            <Link
              href="/messages"
              className={`text-sm font-medium transition-colors relative ${
                isActive("/messages")
                  ? "text-[var(--color-accent)]"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-accent)]"
              }`}
            >
              Messages
              {unreadMessageCount > 0 && !isOnMessagesPage && (
                <span className="absolute -top-1.5 -right-2.5 h-4 w-4 bg-[var(--color-accent)] rounded-full flex items-center justify-center text-[10px] font-bold text-[var(--color-accent-contrast)]">
                  {unreadMessageCount > 9 ? "9+" : unreadMessageCount}
                </span>
              )}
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
                      {notificationsData.map((notification) => (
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

            {/* Friends Dropdown */}
            <div className="relative">
              <button
                onClick={() => setFriendsOpen(!friendsOpen)}
                className="relative p-2 text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors rounded-xl hover:bg-[var(--color-surface-soft)]"
              >
                <Users className="h-5 w-5" />
                {incomingRequests.length > 0 && (
                  <span className="absolute top-0 right-0 h-5 w-5 bg-[var(--color-accent)] rounded-full flex items-center justify-center text-xs font-bold text-white">
                    {incomingRequests.length > 9 ? "9+" : incomingRequests.length}
                  </span>
                )}
              </button>

              {friendsOpen && (
                <div className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto surface rounded-2xl shadow-lg z-50">
                  {/* Pending Requests Section */}
                  {incomingRequests.length > 0 && (
                    <div className="border-b border-[var(--color-border)]">
                      <div className="px-4 py-2 bg-[var(--color-accent)]/10">
                        <p className="text-xs font-semibold text-[var(--color-accent)]">
                          Pending Requests ({incomingRequests.length})
                        </p>
                      </div>
                      {incomingRequests.map((request) => (
                        <div
                          key={request.id}
                          className="px-4 py-3 hover:bg-[var(--color-surface-soft)] transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-strong)] flex items-center justify-center text-sm font-bold text-white overflow-hidden">
                              {getImageUrl(request.requester.avatarUrl) ? (
                                <Image
                                  src={getImageUrl(request.requester.avatarUrl)!}
                                  alt={request.requester.firstName}
                                  width={40}
                                  height={40}
                                  unoptimized
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <span>{request.requester.firstName?.[0]?.toUpperCase() || "U"}</span>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <button
                                onClick={() => {
                                  setFriendsOpen(false);
                                  router.push(`/public/${request.requester.username}`);
                                }}
                                className="text-sm font-medium text-[var(--color-text)] hover:text-[var(--color-accent)] transition-colors text-left truncate"
                              >
                                {request.requester.firstName} {request.requester.lastName}
                              </button>
                              <p className="text-xs text-[var(--color-text-muted)]">@{request.requester.username}</p>
                            </div>
                            <div className="flex gap-1">
                              <button
                                onClick={() => acceptFriendRequest(request.id)}
                                className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 transition-colors"
                                title="Accept"
                              >
                                <Check className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => rejectFriendRequest(request.id)}
                                className="p-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
                                title="Reject"
                              >
                                <XIcon className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Friends List Section */}
                  <div>
                    <div className="px-4 py-2 bg-[var(--color-surface-soft)]">
                      <p className="text-xs font-semibold text-[var(--color-text-muted)]">
                        Friends ({friends.length})
                      </p>
                    </div>
                    {friends.length > 0 ? (
                      friends.map((friend) => (
                        <button
                          key={friend.friendshipId}
                          onClick={() => {
                            setFriendsOpen(false);
                            router.push(`/public/${friend.friend.username}`);
                          }}
                          className="w-full text-left px-4 py-3 hover:bg-[var(--color-surface-soft)] transition-colors flex items-center gap-3"
                        >
                          <div className="relative h-10 w-10 rounded-full bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-strong)] flex items-center justify-center text-sm font-bold text-white overflow-hidden">
                            {getImageUrl(friend.friend.avatarUrl) ? (
                              <Image
                                src={getImageUrl(friend.friend.avatarUrl)!}
                                alt={friend.friend.firstName}
                                width={40}
                                height={40}
                                unoptimized
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <span>{friend.friend.firstName?.[0]?.toUpperCase() || "U"}</span>
                            )}

                            {friend.isOnline ? (
                              <span
                                className="absolute right-0 bottom-0 h-3 w-3 rounded-full bg-emerald-400 border-2 border-[var(--color-bg)]"
                                title="Online"
                              />
                            ) : null}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-[var(--color-text)] truncate">
                              {friend.friend.firstName} {friend.friend.lastName}
                            </p>
                            <p className="text-xs text-[var(--color-text-muted)]">
                              @{friend.friend.username}
                              {friend.isOnline ? " • online" : ""}
                            </p>
                          </div>
                        </button>
                      ))
                    ) : (
                      <div className="px-4 py-6 text-center">
                        <Users className="h-8 w-8 text-[var(--color-text-muted)]/40 mx-auto mb-2" />
                        <p className="text-sm text-[var(--color-text-muted)]">No friends yet</p>
                        <p className="text-xs text-[var(--color-text-muted)]/60 mt-1">Send friend requests to connect</p>
                      </div>
                    )}
                  </div>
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
                  {user?.avatarUrl ? (
                    <Image
                      src={user.avatarUrl}
                      alt="Profile avatar"
                      width={24}
                      height={24}
                      unoptimized
                      className="h-full w-full rounded-full object-cover"
                    />
                  ) : (
                    <span>{user?.firstName?.[0]?.toUpperCase() || "U"}</span>
                  )}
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
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      signOut();
                      router.push("/");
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
                href="/dashboard/bookings"
                className="block px-3 py-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-soft)] rounded-xl transition-colors font-medium"
                onClick={() => setMobileOpen(false)}
              >
                My Bookings
              </Link>
              <Link
                href="/organizations"
                className="block px-3 py-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-soft)] rounded-xl transition-colors font-medium"
                onClick={() => setMobileOpen(false)}
              >
                Organizations
              </Link>
              {/* Dashboard link - only for organizers (hidden for regular users and SUPER_ADMIN) */}
              {user?.isOrganizer && user?.role !== "SUPER_ADMIN" && (
                <Link
                  href="/dashboard/org"
                  className="block px-3 py-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-surface-soft)] rounded-xl transition-colors font-medium"
                  onClick={() => setMobileOpen(false)}
                >
                  Dashboard
                </Link>
              )}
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
                    {notificationsData?.slice(0, 3).map((notification) => (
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
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    signOut();
                    router.push("/");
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
