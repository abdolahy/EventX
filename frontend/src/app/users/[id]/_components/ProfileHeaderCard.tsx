"use client";

// Hero card for a public user profile:
//   - avatar + name + role badge
//   - username + join date + interest count
//   - (when logged in & not viewing self) friend/message/report actions
//   - interests list pills

import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { FriendshipRequest, PublicUserProfile } from "@/lib/api";
import type { FriendshipStatus } from "@/hooks/useFriendships";
import { FriendActions } from "./FriendActions";

type Props = {
  profile: PublicUserProfile;
  initials: string;
  viewerId: string | null;
  friendshipStatus: FriendshipStatus;
  friendshipLoading: boolean;
  pendingRequests: FriendshipRequest[];
  onSendFriend: (id: string) => void;
  onAcceptFriend: (requestId: string) => void;
  onRejectFriend: (requestId: string) => void;
  onRemoveFriend: (id: string) => void;
  onReport: () => void;
  reporting: boolean;
  isSuperAdmin?: boolean;
  canBan?: boolean;
  onBan?: () => void;
  onUnban?: () => void;
  banLoading?: boolean;
};

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

export function ProfileHeaderCard({
  profile,
  initials,
  viewerId,
  friendshipStatus,
  friendshipLoading,
  pendingRequests,
  onSendFriend,
  onAcceptFriend,
  onRejectFriend,
  onRemoveFriend,
  onReport,
  reporting,
  isSuperAdmin,
  canBan,
  onBan,
  onUnban,
  banLoading,
}: Props) {
  const router = useRouter();
  const isAdmin = profile.role === "ADMIN" || profile.role === "SUPER_ADMIN";
  const canAct = viewerId && viewerId !== profile.id;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card rounded-3xl border border-white/10 p-8 mb-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-start gap-6">
        <div className="shrink-0">
          <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-[var(--color-accent)]/30 to-[var(--color-accent-strong)]/30 flex items-center justify-center border border-white/20">
            {profile.avatarUrl ? (
              <Image
                src={profile.avatarUrl}
                alt={`${profile.firstName} ${profile.lastName} avatar`}
                width={96}
                height={96}
                unoptimized
                className="h-full w-full rounded-2xl object-cover"
              />
            ) : (
              <span className="text-3xl font-bold text-white">{initials}</span>
            )}
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold text-white">
              {profile.firstName} {profile.lastName}
            </h1>
            {profile.isBanned && (
              <Badge className="bg-gradient-to-r from-red-600 to-red-700 text-white border-0 font-semibold">
                <iconRegistry.ban className="w-3 h-3 mr-1" />
                BANNED
              </Badge>
            )}
            {isAdmin ? (
              <Badge className="bg-gradient-to-r from-red-500 to-red-600 text-white border-0 font-semibold">
                <iconRegistry.crown className="w-3 h-3 mr-1" />
                Admin
              </Badge>
            ) : (
              profile.isOrganizer && (
                <Badge className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] text-[var(--color-accent-contrast)] border-0 font-semibold">
                  <iconRegistry.crown className="w-3 h-3 mr-1" />
                  Organizer
                </Badge>
              )
            )}
          </div>

          {profile.username && (
            <p className="text-white/50 text-lg mb-4">@{profile.username}</p>
          )}

          <div className="flex flex-wrap items-center gap-4 text-sm text-white/50">
            <span className="flex items-center gap-1.5">
              <iconRegistry.calendar className="w-4 h-4 text-[var(--color-accent)]" />
              Joined {formatDate(profile.createdAt)}
            </span>
            <span className="flex items-center gap-1.5">
              <iconRegistry.sparkles className="w-4 h-4 text-[var(--color-accent-strong)]" />
              {profile.interests.length} interests
            </span>
          </div>
        </div>

        {(canAct || canBan) && (
          <div className="flex flex-col gap-2 sm:ml-auto">
            {canAct && (
              <>
                <FriendActions
                  profileId={profile.id}
                  status={friendshipStatus}
                  loading={friendshipLoading}
                  pendingRequests={pendingRequests}
                  onSend={onSendFriend}
                  onAccept={onAcceptFriend}
                  onReject={onRejectFriend}
                  onRemove={onRemoveFriend}
                />
                <Button
                  onClick={() => router.push(`/messages?userId=${profile.id}`)}
                  className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold"
                >
                  <iconRegistry.message className="w-4 h-4 mr-2" />
                  Message
                </Button>
                <Button
                  variant="outline"
                  onClick={onReport}
                  disabled={reporting}
                  className="border-white/20 text-white/70 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/30"
                >
                  {reporting ? <iconRegistry.loader className="w-4 h-4 mr-2 animate-spin" /> : <iconRegistry.flag className="w-4 h-4 mr-2" />}
                  Report
                </Button>
              </>
            )}
            {canBan && (
              <>
                {profile.isBanned ? (
                  <Button
                    onClick={onUnban}
                    disabled={banLoading}
                    className="bg-gradient-to-r from-green-600 to-green-700 hover:opacity-90 text-white font-bold"
                  >
                    {banLoading ? <iconRegistry.loader className="w-4 h-4 mr-2 animate-spin" /> : <iconRegistry.check className="w-4 h-4 mr-2" />}
                    Unban User
                  </Button>
                ) : (
                  <Button
                    onClick={onBan}
                    disabled={banLoading}
                    className="bg-gradient-to-r from-red-600 to-red-700 hover:opacity-90 text-white font-bold"
                  >
                    {banLoading ? <iconRegistry.loader className="w-4 h-4 mr-2 animate-spin" /> : <iconRegistry.ban className="w-4 h-4 mr-2" />}
                    Ban User
                  </Button>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {profile.interests.length > 0 && (
        <div className="mt-6 pt-6 border-t border-white/10">
          <h3 className="text-sm font-semibold text-white/70 mb-3 flex items-center gap-2">
            <iconRegistry.user className="w-4 h-4 text-[var(--color-accent)]" />
            Interests
          </h3>
          <div className="flex flex-wrap gap-2">
            {profile.interests.map((entry) => (
              <span
                key={entry.id}
                className="px-3 py-1.5 rounded-full bg-white/10 text-white/80 text-sm border border-white/10 hover:border-[var(--color-accent)]/30 transition-colors"
              >
                {entry.interest.name}
              </span>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
