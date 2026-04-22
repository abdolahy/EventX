"use client";

// Public profile page for any user.
//
// Responsibilities are delegated to child components; this file wires
// up data fetching (profile + hosted events), friendship state, and
// the "report user" action.
//
// Viewer limitations:
//   - Cannot report themselves.
//   - Must be logged in to send a DM or friend request.

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import {
  eventsApi,
  reportsApi,
  usersApi,
  adminApi,
  ApiError,
  type BackendEvent,
  type PublicUserProfile,
} from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useFriendships } from "@/hooks/useFriendships";
import { Navbar, Footer } from "@/components/landing";
import { Button } from "@/components/ui/button";
import { ProfileHeaderCard } from "./_components/ProfileHeaderCard";
import { HostedEventsCard, type ProfileEvent } from "./_components/HostedEventsCard";
import { LoginModal } from "@/components/auth/LoginModal";
import { SignupModal } from "@/components/auth/SignupModal";

export default function UserProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const userId = params.id as string;

  const [profile, setProfile] = useState<PublicUserProfile | null>(null);
  const [events, setEvents] = useState<ProfileEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [reporting, setReporting] = useState(false);
  const [isPrivate, setIsPrivate] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [signupModalOpen, setSignupModalOpen] = useState(false);
  const [authRequired, setAuthRequired] = useState(false);
  const [banLoading, setBanLoading] = useState(false);

  const {
    friendshipStatus,
    sendFriendRequest,
    acceptFriendRequest,
    rejectFriendRequest,
    removeFriend,
    pendingRequests,
    loading: friendshipLoading,
  } = useFriendships(profile?.id, user?.id);

  const isSuperAdmin = user?.role === "SUPER_ADMIN";
  const canBan = isSuperAdmin && user?.id !== profile?.id && profile?.role !== "SUPER_ADMIN";

  const handleBanUser = async () => {
    if (!user || !profile || !isSuperAdmin) return;
    if (!window.confirm(`Are you sure you want to ban ${profile.firstName} ${profile.lastName}?`)) return;

    setBanLoading(true);
    try {
      const result = await adminApi.banUser(profile.id, user.username || user.email);
      toast.success(result.message || "User has been banned");
      setProfile((prev) => prev ? { ...prev, isBanned: true } : prev);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to ban user");
    } finally {
      setBanLoading(false);
    }
  };

  const handleUnbanUser = async () => {
    if (!user || !profile || !isSuperAdmin) return;
    if (!window.confirm(`Are you sure you want to unban ${profile.firstName} ${profile.lastName}?`)) return;

    setBanLoading(true);
    try {
      const result = await adminApi.unbanUser(profile.id, user.username || user.email);
      toast.success(result.message || "User has been unbanned");
      setProfile((prev) => prev ? { ...prev, isBanned: false } : prev);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to unban user");
    } finally {
      setBanLoading(false);
    }
  };

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;

    const load = async () => {
      try {
        const profileData = await usersApi.getPublic(userId);
        if (!profileData || cancelled) return;
        setProfile(profileData);

        // Only organizers have events to show.
        if (profileData.isOrganizer) {
          const organizerEvents = await eventsApi.listByOrganizer(profileData.id);
          if (cancelled) return;
          setEvents(
            organizerEvents.map((e: BackendEvent) => ({
              id: e.id,
              title: e.title,
              startTime: e.startTime,
              location: e.location,
              type: e.type,
            })),
          );
        } else if (!cancelled) {
          setEvents([]);
        }
      } catch (err) {
        if (!cancelled) {
          setProfile(null);
          setEvents([]);
          if (err instanceof ApiError && err.status === 403) {
            setIsPrivate(true);
          } else if (err instanceof ApiError && err.status === 401) {
            setAuthRequired(true);
            setLoginModalOpen(true);
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const initials = useMemo(() => {
    if (!profile) return "?";
    const first = profile.firstName?.[0] ?? "";
    const last = profile.lastName?.[0] ?? "";
    return `${first}${last}`.toUpperCase() || "?";
  }, [profile]);

  // Reload profile after user logs in
  useEffect(() => {
    if (user && authRequired) {
      setAuthRequired(false);
      setLoading(true);
      void (async () => {
        try {
          const profileData = await usersApi.getPublic(userId);
          setProfile(profileData);
          if (profileData.isOrganizer) {
            const organizerEvents = await eventsApi.listByOrganizer(profileData.id);
            setEvents(
              organizerEvents.map((e: BackendEvent) => ({
                id: e.id,
                title: e.title,
                startTime: e.startTime,
                location: e.location,
                type: e.type,
              })),
            );
          }
        } catch {
          setProfile(null);
          setEvents([]);
        } finally {
          setLoading(false);
        }
      })();
    }
  }, [user, authRequired, userId]);

  const handleReportUser = async () => {
    if (!user || !profile) {
      setLoginModalOpen(true);
      return;
    }
    if (user.id === profile.id) return;

    const reason = window.prompt("Why are you reporting this user?");
    if (!reason || !reason.trim()) return;

    setReporting(true);
    try {
      const report = await reportsApi.reportUser(profile.id, {
        reporterUserId: user.id,
        reason: reason.trim(),
      });
      toast[report.alreadyReported ? "info" : "success"](
        report.alreadyReported ? "You already reported this user" : "User reported",
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to report user");
    } finally {
      setReporting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-bg)] via-[var(--color-bg-soft)] to-[var(--color-surface-soft)]" />
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[var(--color-accent)]/10 rounded-full blur-[120px]" />
        <Navbar />
        <div className="relative z-10 pt-24 flex items-center justify-center">
          <iconRegistry.loader className="w-8 h-8 animate-spin text-[var(--color-accent)]" />
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)] flex flex-col relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-bg)] via-[var(--color-bg-soft)] to-[var(--color-surface-soft)]" />
        <Navbar />
        <main className="flex-1 pt-24 flex items-center justify-center px-4 relative z-10">
          <div className="text-center">
            <div className="h-20 w-20 rounded-full bg-[var(--color-accent)]/10 flex items-center justify-center mx-auto mb-6">
              <iconRegistry.user className="h-10 w-10 text-[var(--color-accent)]" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-4">
              {authRequired
                ? "Authentication Required"
                : isPrivate
                  ? "Private Profile"
                  : "User Not Found"}
            </h1>
            <p className="text-white/60 mb-8 max-w-md mx-auto">
              {authRequired
                ? "Please log in to view this user profile."
                : isPrivate
                  ? "This user has set their profile to private. Only friends can view their profile."
                  : "This user profile doesn't exist or may have been removed."}
            </p>
            <Button
              onClick={() => router.push("/events")}
              className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold"
            >
              <iconRegistry.arrowLeft className="w-4 h-4 mr-2" /> Back to Events
            </Button>
          </div>
        </main>

        {loginModalOpen && (
          <LoginModal
            onClose={() => setLoginModalOpen(false)}
            onSwitchToSignup={() => {
              setLoginModalOpen(false);
              setSignupModalOpen(true);
            }}
          />
        )}
        {signupModalOpen && (
          <SignupModal
            onClose={() => setSignupModalOpen(false)}
            onSwitchToLogin={() => {
              setSignupModalOpen(false);
              setLoginModalOpen(true);
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-bg)] via-[var(--color-bg-soft)] to-[var(--color-surface-soft)]" />
      <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[var(--color-accent)]/10 rounded-full blur-[120px]" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-[var(--color-accent-strong)]/10 rounded-full blur-[100px]" />

      <Navbar />
      <main className="flex-1 pt-20 pb-16 relative z-10">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="mb-6">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.back()}
              className="border-white/20 text-white/70 hover:bg-white/10"
            >
              <iconRegistry.arrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </div>

          <ProfileHeaderCard
            profile={profile}
            initials={initials}
            viewerId={user?.id ?? null}
            friendshipStatus={friendshipStatus}
            friendshipLoading={friendshipLoading}
            pendingRequests={pendingRequests}
            onSendFriend={sendFriendRequest}
            onAcceptFriend={acceptFriendRequest}
            onRejectFriend={rejectFriendRequest}
            onRemoveFriend={removeFriend}
            onReport={handleReportUser}
            reporting={reporting}
            isSuperAdmin={isSuperAdmin}
            canBan={canBan}
            onBan={handleBanUser}
            onUnban={handleUnbanUser}
            banLoading={banLoading}
          />

          {profile.isOrganizer && <HostedEventsCard events={events} />}
        </div>
      </main>
      <Footer />

      {loginModalOpen && (
        <LoginModal
          onClose={() => setLoginModalOpen(false)}
          onSwitchToSignup={() => {
            setLoginModalOpen(false);
            setSignupModalOpen(true);
          }}
        />
      )}
      {signupModalOpen && (
        <SignupModal
          onClose={() => setSignupModalOpen(false)}
          onSwitchToLogin={() => {
            setSignupModalOpen(false);
            setLoginModalOpen(true);
          }}
        />
      )}
    </div>
  );
}
