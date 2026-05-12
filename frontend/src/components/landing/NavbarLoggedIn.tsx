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
  const [chatUnread, setChatUnread] = useState(0);

  const toggleChat = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("globalchat:toggle"));
      setChatUnread(0);
    }
  };
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const {
    notifications,
    unreadCount,
    pendingOrgRequestCount,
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
          ? "bg-[var(--color-bg)]/95 backdrop-blur-sm border-b border-[var(--color-border)]/40"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link href="/" className="flex items-center gap-1">
            <span className="text-xl font-bold tracking-tight text-white">Event<span style={{color:"#1a8cff"}}>X</span></span>
            <span className="text-[9px] font-semibold self-end mb-0.5 tracking-widest" style={{ color: '#1a8cff' }}>.ma</span>
          </Link>

          <NavDesktopLinks
            user={user}
            pendingOrgRequestCount={pendingOrgRequestCount}
            isOnOrgDashboard={isOnOrgDashboard}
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
              type="button"
              onClick={toggleChat}
              className="relative p-2 text-[var(--color-text-muted)] hover:text-white transition-colors"
              aria-label="Global chat"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              {chatUnread > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full text-[9px] font-bold text-white flex items-center justify-center" style={{ background: "#ef4444" }}>
                  {chatUnread > 9 ? "9+" : chatUnread}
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
