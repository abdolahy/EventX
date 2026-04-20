"use client";

// Main navbar shown when a user is authenticated.
//
// Acts as the composition root: fetches badge counts from
// `useNavbarBadges`, owns the dropdown/drawer open state, and passes
// everything down to the section components. The heavy lifting (data
// fetching, derived counts, link groups, mobile drawer) lives in
// `./navbar/*`.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Menu, X, Users } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { notificationsApi } from "@/lib/api";
import { logError } from "@/lib/logger";
import { useNavbarBadges } from "./navbar/useNavbarBadges";
import { NotificationsDropdown } from "./navbar/NotificationsDropdown";
import { ProfileMenu } from "./navbar/ProfileMenu";
import { NavDesktopLinks } from "./navbar/NavDesktopLinks";
import { NavMobileDrawer } from "./navbar/NavMobileDrawer";

const NavbarLoggedIn = () => {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const {
    notifications,
    unreadCount,
    unreadMessageCount,
    pendingOrgRequestCount,
    incomingFriendRequestCount,
    isOnMessagesPage,
    isOnOrgDashboard,
  } = useNavbarBadges(user);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleMarkNotificationRead = async (id: string) => {
    try {
      await notificationsApi.markRead(id);
      await queryClient.refetchQueries({ queryKey: ["notifications", user?.id] });
      toast.success("Notification marked as read");
    } catch (error) {
      logError("Failed to mark notification as read:", error);
      toast.error("Failed to mark notification as read");
    }
  };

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
          <Link href="/" className="flex items-center group">
            <span
              className="text-xl font-bold text-[var(--color-text)] tracking-tight block"
              style={{ fontFamily: "var(--font-heading), serif" }}
            >
              Evento
            </span>
          </Link>

          <NavDesktopLinks
            user={user}
            pendingOrgRequestCount={pendingOrgRequestCount}
            unreadMessageCount={unreadMessageCount}
            isOnOrgDashboard={isOnOrgDashboard}
            isOnMessagesPage={isOnMessagesPage}
          />

          <div className="hidden md:flex items-center gap-3">
            <NotificationsDropdown
              open={notificationsOpen}
              onToggle={() => setNotificationsOpen((v) => !v)}
              onClose={() => setNotificationsOpen(false)}
              notifications={notifications}
              unreadCount={unreadCount}
              onMarkRead={handleMarkNotificationRead}
            />

            <button
              onClick={() => router.push("/messages?tab=friends")}
              className="relative p-2 text-[var(--color-text-muted)] hover:text-[var(--color-accent)] transition-colors rounded-xl hover:bg-[var(--color-surface-soft)]"
            >
              <Users className="h-5 w-5" />
              {incomingFriendRequestCount > 0 && (
                <span className="absolute top-0 right-0 h-5 w-5 bg-[var(--color-accent)] rounded-full flex items-center justify-center text-xs font-bold text-white">
                  {incomingFriendRequestCount > 9 ? "9+" : incomingFriendRequestCount}
                </span>
              )}
            </button>

            <ProfileMenu
              user={user}
              open={profileOpen}
              onToggle={() => setProfileOpen((v) => !v)}
              onClose={() => setProfileOpen(false)}
              onSignOut={signOut}
            />
          </div>

          <button
            className="md:hidden p-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {mobileOpen && (
          <NavMobileDrawer
            user={user}
            unreadCount={unreadCount}
            notifications={notifications}
            onClose={() => setMobileOpen(false)}
            onSignOut={signOut}
          />
        )}
      </div>
    </nav>
  );
};

export default NavbarLoggedIn;
