"use client";

// Main navbar shown when a user is authenticated.
//
// Acts as the composition root: fetches badge counts from
// `useNavbarBadges`, owns the dropdown/drawer open state, and passes
// everything down to the section components. The heavy lifting (data
// fetching, derived counts, link groups, mobile drawer) lives in
// `./navbar/*`.

import Link from "next/link";
import { useState, useEffect } from "react";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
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
          <Link href="/" className="flex items-center gap-1 group">
            <span
              className="text-xl font-bold tracking-tight"
              style={{
                fontFamily: "var(--font-page), sans-serif",
                background: "linear-gradient(135deg, #c9993a, #f0c870)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              EventX
            </span>
            <span className="text-[10px] font-semibold text-[var(--color-accent)]/60 self-end mb-0.5 tracking-widest">.ma</span>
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
            {mobileOpen ? <iconRegistry.x className="h-6 w-6" /> : <iconRegistry.menu className="h-6 w-6" />}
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
