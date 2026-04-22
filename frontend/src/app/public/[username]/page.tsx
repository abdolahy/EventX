"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { Navbar, Footer } from "@/components/landing";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { usersApi, getImageUrl, ApiError, adminApi } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useFriendships } from "@/hooks/useFriendships";
import { FriendActionButton } from "./_components/FriendActionButton";
import { PublicEventCard } from "./_components/PublicEventCard";
import { LoginModal } from "@/components/auth/LoginModal";
import { SignupModal } from "@/components/auth/SignupModal";

interface PublicUserProfile {
  id: string;
  username: string | null;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  displayName: string;
  isOrganizer: boolean;
  isBanned?: boolean;
  role?: string;
  createdAt: string;
  stats: { eventsCreated: number; bookingsTotal: number };
  interests: Array<{ id: string; interest: { id: string; name: string } }>;
  organizationProfile?: {
    id: string;
    name: string;
    description: string | null;
    approvalStatus: string;
  };
  events: Array<{
    id: string;
    title: string;
    description: string;
    startTime: string;
    endTime: string;
    location: string;
    imageUrl: string | null;
    status: string;
    type: string;
    capacity: number;
    _count: { bookings: number };
  }>;
}

export default function PublicProfilePage() {
  const params = useParams();
  const username = params.username as string;
  const { user: currentUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<PublicUserProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [signupModalOpen, setSignupModalOpen] = useState(false);
  const [authRequired, setAuthRequired] = useState(false);
  const [banLoading, setBanLoading] = useState(false);

  const isAdmin = currentUser?.role === "SUPER_ADMIN";
  const canBan = isAdmin && user && currentUser.id !== user.id && user.role !== "SUPER_ADMIN";

  const {
    pendingRequests,
    friends,
    loading: friendsLoading,
    sendFriendRequest,
    acceptFriendRequest,
    rejectFriendRequest,
    removeFriend,
  } = useFriendships(user?.id, currentUser?.id);

  useEffect(() => {
    const loadProfile = async () => {
      setLoading(true);
      setError(null);
      try {
        const profile = await usersApi.getPublicByUsername(username);
        setUser(profile as unknown as PublicUserProfile);
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : "Failed to load user profile";
        setError(errorMsg);
        // Check for 401 unauthorized - need to login
        if (err instanceof ApiError && err.status === 401) {
          setAuthRequired(true);
          setLoginModalOpen(true);
          // Don't show toast for auth required
        } else {
          // Don't show toast for private profiles (403) or not found (404) - we show a friendly UI instead
          const isPrivateOrNotFound =
            errorMsg.toLowerCase().includes("private") ||
            errorMsg.toLowerCase().includes("forbidden") ||
            errorMsg.toLowerCase().includes("not found") ||
            errorMsg.toLowerCase().includes("404");
          if (!isPrivateOrNotFound) {
            toast.error(errorMsg);
          }
        }
      } finally {
        setLoading(false);
      }
    };

    if (username) void loadProfile();
  }, [username]);

  // Reload profile after user logs in
  useEffect(() => {
    if (currentUser && authRequired) {
      setAuthRequired(false);
      setLoading(true);
      void (async () => {
        try {
          const profile = await usersApi.getPublicByUsername(username);
          setUser(profile as unknown as PublicUserProfile);
          setError(null);
        } catch (err: unknown) {
          const errorMsg = err instanceof Error ? err.message : "Failed to load user profile";
          setError(errorMsg);
          setUser(null);
        } finally {
          setLoading(false);
        }
      })();
    }
  }, [currentUser, authRequired, username]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)] flex flex-col">
        <Navbar />
        <main className="flex-1 pt-32 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <iconRegistry.loader className="w-10 h-10 text-[var(--color-accent)] animate-spin" />
            <p className="text-white/60">Loading profile...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !user) {
    const isPrivateProfile =
      error?.toLowerCase().includes("private") || error?.toLowerCase().includes("forbidden");

    return (
      <div className="min-h-screen bg-[var(--color-bg)] flex flex-col">
        <Navbar />
        <main className="flex-1 pt-24 flex items-center justify-center px-4">
          <div className="text-center">
            <div className="h-20 w-20 rounded-full bg-[var(--color-accent)]/10 flex items-center justify-center mx-auto mb-6">
              <iconRegistry.user className="h-10 w-10 text-[var(--color-accent)]" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-4">
              {authRequired
                ? "Authentication Required"
                : isPrivateProfile
                  ? "Private Profile"
                  : "User Not Found"}
            </h1>
            <p className="text-white/60 mb-8 max-w-md mx-auto">
              {authRequired
                ? "Please log in to view this user profile."
                : isPrivateProfile
                  ? "This user has set their profile to private. Only friends can view their profile."
                  : error || "This user profile doesn't exist"}
            </p>
            <Link href="/">
              <Button className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold">
                <iconRegistry.arrowLeft className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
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

  const avatarUrl = getImageUrl(user.avatarUrl);
  const roleLabel =
    user.role === "ADMIN" || user.role === "SUPER_ADMIN"
      ? "Admin"
      : user.isOrganizer
        ? "Event Organizer"
        : "Community Member";

  return (
    <div className="min-h-screen bg-[var(--color-bg)] flex flex-col">
      <Navbar />

      <main className="flex-1 pt-24 pb-16 px-4">
        <div className="container mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <Link href="/">
              <Button
                variant="outline"
                size="sm"
                className="mb-6 border-white/20 text-white hover:bg-white/10 rounded-full px-4"
              >
                <iconRegistry.arrowLeft className="w-4 h-4 mr-2" /> Back
              </Button>
            </Link>

            <div className="flex items-start gap-6">
              <div className="h-24 w-24 rounded-3xl bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-accent-strong)] flex items-center justify-center shadow-lg shadow-[var(--color-accent)]/20 overflow-hidden flex-shrink-0">
                {avatarUrl ? (
                  <Image
                    src={avatarUrl}
                    alt={user.displayName}
                    width={96}
                    height={96}
                    unoptimized
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <iconRegistry.user className="h-12 w-12 text-[var(--color-accent-contrast)]" />
                )}
              </div>

              <div className="flex-1">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h1 className="text-4xl font-bold text-white">{user.displayName}</h1>
                    <p className="text-white/60 mt-1">
                      {roleLabel} • Member since{" "}
                      {new Date(user.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                    {user.username && (
                      <p className="text-[var(--color-accent)] mt-2 flex items-center gap-1">
                        <span>@{user.username}</span>
                      </p>
                    )}
                    {user.isBanned && (
                      <Badge className="mt-2 bg-red-500/20 text-red-400 border-red-500/30">
                        <iconRegistry.ban className="w-3 h-3 mr-1" /> Banned
                      </Badge>
                    )}
                  </div>

                  {currentUser && currentUser.id !== user.id && (
                    <FriendActionButton
                      targetUserId={user.id}
                      pendingRequests={pendingRequests}
                      friends={friends}
                      loading={friendsLoading}
                      onSendRequest={() => sendFriendRequest(user.id)}
                      onAcceptRequest={acceptFriendRequest}
                      onRejectRequest={rejectFriendRequest}
                      onRemoveFriend={() => removeFriend(user.id)}
                    />
                  )}

                  {/* Admin Ban/Unban Buttons */}
                  {canBan && (
                    <div className="flex items-center gap-2">
                      {user.isBanned ? (
                        <Button
                          onClick={async () => {
                            setBanLoading(true);
                            try {
                              await adminApi.unbanUser(user.id, currentUser?.username || "");
                              setUser({ ...user, isBanned: false });
                              toast.success("User has been unbanned");
                            } catch (err) {
                              toast.error(err instanceof Error ? err.message : "Failed to unban user");
                            } finally {
                              setBanLoading(false);
                            }
                          }}
                          disabled={banLoading}
                          variant="outline"
                          className="border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/10"
                        >
                          <iconRegistry.check className="w-4 h-4 mr-2" />
                          {banLoading ? "Processing..." : "Unban User"}
                        </Button>
                      ) : (
                        <Button
                          onClick={async () => {
                            if (!window.confirm(`Are you sure you want to ban ${user.displayName}?`)) return;
                            setBanLoading(true);
                            try {
                              await adminApi.banUser(user.id, currentUser?.username || "");
                              setUser({ ...user, isBanned: true });
                              toast.success("User has been banned");
                            } catch (err) {
                              toast.error(err instanceof Error ? err.message : "Failed to ban user");
                            } finally {
                              setBanLoading(false);
                            }
                          }}
                          disabled={banLoading}
                          variant="outline"
                          className="border-red-500/50 text-red-400 hover:bg-red-500/10"
                        >
                          <iconRegistry.ban className="w-4 h-4 mr-2" />
                          {banLoading ? "Processing..." : "Ban User"}
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="mb-8 grid grid-cols-2 gap-4"
          >
            <div className="rounded-2xl glass-card border border-white/10 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-white">{user.stats.eventsCreated}</div>
                  <div className="text-xs text-white/50">Events Created</div>
                </div>
                <iconRegistry.sparkles className="w-6 h-6 text-[var(--color-accent)]" />
              </div>
            </div>

            <div className="rounded-2xl glass-card border border-white/10 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-white">{user.stats.bookingsTotal}</div>
                  <div className="text-xs text-white/50">Bookings</div>
                </div>
                <iconRegistry.bookOpen className="w-6 h-6 text-emerald-400" />
              </div>
            </div>
          </motion.div>

          {user.interests.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mb-8 rounded-3xl glass-card border border-white/10 p-6"
            >
              <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <iconRegistry.heart className="w-5 h-5 text-[var(--color-accent-strong)]" />
                Interests
              </h2>
              <div className="flex flex-wrap gap-2">
                {user.interests.map((ui) => (
                  <Badge
                    key={ui.id}
                    className="bg-[var(--color-accent)]/10 text-[var(--color-accent)] border-[var(--color-accent)]/30 hover:bg-[var(--color-accent)]/20"
                  >
                    {ui.interest.name}
                  </Badge>
                ))}
              </div>
            </motion.section>
          )}

          {user.organizationProfile && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="mb-8 rounded-3xl glass-card border border-white/10 p-6"
            >
              <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <iconRegistry.link className="w-5 h-5 text-[var(--color-accent)]" />
                Organization
              </h2>
              <h3 className="text-xl font-semibold text-white mb-2">
                {user.organizationProfile.name}
              </h3>
              <p className="text-white/70 mb-3">
                {user.organizationProfile.description || "No description"}
              </p>
              <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                Organization
              </Badge>
            </motion.section>
          )}

          {user.events.length > 0 ? (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                <iconRegistry.sparkles className="w-6 h-6 text-[var(--color-accent)]" />
                Events by {user.displayName}
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {user.events.map((event) => (
                  <PublicEventCard key={event.id} event={event} />
                ))}
              </div>
            </motion.section>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="rounded-2xl glass-card border border-white/10 p-12 text-center"
            >
              <iconRegistry.sparkles className="w-12 h-12 text-white/20 mx-auto mb-4" />
              <p className="text-white/60">
                {user.displayName} hasn&apos;t created any events yet.
              </p>
            </motion.div>
          )}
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
