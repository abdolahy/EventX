"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { PublicUserProfile } from "@/lib/api";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import Image from "next/image";
import { useProgressRouter } from "@/hooks/useProgressRouter";
import { toast } from "sonner";
import { showNavProgress } from "@/lib/showNavProgress";

export interface MemberRequest {
  id: string;
  user: PublicUserProfile;
  requestedAt: string;
}

// --- Join Request Card ---

type RequestProps = {
  request: MemberRequest;
  index: number;
  actionLoading: string | null;
  onAction: (id: string, action: "approve" | "reject") => void;
};

export function JoinRequestCard({ request, index, actionLoading, onAction }: RequestProps) {
  const isLoading = actionLoading === request.id;
  const router = useProgressRouter();

  const handleViewProfile = () => {
    const username = request.user.username;
    if (username) {
      showNavProgress();
      router.push(`/public/${username}`);
    } else {
      toast.error("User has not set a username yet");
    }
  };

  return (
    <motion.div
      key={request.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      style={{ border: '1px solid var(--color-border)', background: 'var(--color-surface)', borderRadius: 2 }}
      className="p-5 flex items-center justify-between"
    >
      <div className="flex items-center gap-3">
        <button
          onClick={handleViewProfile}
          style={{ background: 'var(--color-surface-soft)', borderRadius: 2 }}
          className="w-12 h-12 flex items-center justify-center hover:ring-2 hover:ring-[var(--color-accent)]/50 transition-all overflow-hidden"
        >
          {request.user.avatarUrl ? (
            <Image
              src={request.user.avatarUrl}
              alt={`${request.user.firstName} ${request.user.lastName} avatar`}
              width={48}
              height={48}
              unoptimized
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-lg font-bold text-[var(--color-accent)]">
              {request.user.firstName?.[0] || request.user.username?.[0] || "U"}
            </span>
          )}
        </button>
        <div>
          <button
            onClick={handleViewProfile}
            className="font-medium text-white hover:text-[var(--color-accent)] transition-colors text-left"
          >
            {request.user.firstName} {request.user.lastName}
          </button>
          <p className="text-sm text-[#8a8fa8]">@{request.user.username || request.user.id.slice(0, 8)}</p>
        </div>
      </div>
      <div className="flex gap-2">
        <Button
          size="sm"
          onClick={() => onAction(request.id, "approve")}
          disabled={isLoading}
          style={{ background: 'rgba(16,185,129,0.2)', borderRadius: 2, border: 'none', color: '#34d399' }}
        >
          {isLoading ? <iconRegistry.loader className="w-4 h-4 animate-spin" /> : <iconRegistry.check className="w-4 h-4" />}
        </Button>
        <Button
          size="sm"
          onClick={() => onAction(request.id, "reject")}
          disabled={isLoading}
          style={{ border: '1px solid var(--color-border)', borderRadius: 2, background: 'transparent', color: '#8a8fa8' }}
        >
          <iconRegistry.x className="w-4 h-4" />
        </Button>
      </div>
    </motion.div>
  );
}

// --- Member Card ---

type MemberProps = {
  member: { id: string; role: string; joinedAt: string; user: PublicUserProfile };
  index: number;
  actionLoading: string | null;
  onRemove?: (id: string) => void;
  canRemove?: boolean;
};

export function MemberCard({ member, index, actionLoading, onRemove, canRemove }: MemberProps) {
  const router = useProgressRouter();

  const handleViewProfile = () => {
    const username = member.user.username;
    if (username) {
      showNavProgress();
      router.push(`/public/${username}`);
    } else {
      toast.error("User has not set a username yet");
    }
  };

  return (
    <motion.div
      key={member.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03 }}
      style={{ border: '1px solid var(--color-border)', background: 'var(--color-surface)', borderRadius: 2 }}
      className="p-4 flex items-center gap-4"
    >
      <button
        onClick={handleViewProfile}
        style={{ background: 'var(--color-surface-soft)', borderRadius: 2 }}
        className="w-12 h-12 flex items-center justify-center shrink-0 hover:ring-2 hover:ring-[var(--color-accent)]/50 transition-all overflow-hidden"
      >
        {member.user.avatarUrl ? (
          <Image
            src={member.user.avatarUrl}
            alt={`${member.user.firstName} ${member.user.lastName} avatar`}
            width={48}
            height={48}
            unoptimized
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="text-lg font-bold text-[var(--color-accent)]">
            {member.user.firstName?.[0] || member.user.username?.[0] || "U"}
          </span>
        )}
      </button>
      <div className="flex-1 min-w-0">
        <button
          onClick={handleViewProfile}
          className="font-medium text-white truncate hover:text-[var(--color-accent)] transition-colors block text-left"
        >
          {member.user.firstName} {member.user.lastName}
        </button>
        <p className="text-sm text-[#8a8fa8] truncate">@{member.user.username || member.user.id.slice(0, 8)}</p>
      </div>
      <div className="flex items-center gap-2">
        <Badge className={cn(
          "text-[10px] font-bold",
          member.role === "OWNER"
            ? "bg-[var(--color-accent)]/20 text-[var(--color-accent)] border-[var(--color-accent)]/30"
            : "text-[#8a8fa8]"
        )}
          style={member.role !== "OWNER" ? { background: 'var(--color-surface-soft)', border: '1px solid var(--color-border)' } : undefined}
        >
          {member.role}
        </Badge>
        {canRemove && onRemove && member.role !== "OWNER" && (
          <Button
            size="sm"
            onClick={() => onRemove(member.id)}
            disabled={actionLoading === member.id}
            style={{ border: '1px solid var(--color-border)', borderRadius: 2, background: 'transparent', color: '#8a8fa8' }}
            className="h-8 w-8 p-0 hover:border-red-500/30 hover:text-red-400"
          >
            {actionLoading === member.id ? (
              <iconRegistry.loader className="w-4 h-4 animate-spin" />
            ) : (
              <iconRegistry.trash className="w-4 h-4" />
            )}
          </Button>
        )}
      </div>
    </motion.div>
  );
}

// --- Empty Members State ---

export function EmptyMembersState() {
  return (
    <div
      style={{ background: 'var(--color-surface)', border: '1px dashed var(--color-border)', borderRadius: 2 }}
      className="p-16 text-center"
    >
      <div
        style={{ background: 'var(--color-surface-soft)', borderRadius: 2 }}
        className="h-20 w-20 flex items-center justify-center mx-auto mb-6"
      >
        <iconRegistry.users className="h-10 w-10 text-[var(--color-accent)]" />
      </div>
      <h3 className="text-xl font-bold text-white mb-2">No members yet</h3>
      <p className="text-[var(--color-text-muted)]">Members will appear here once they join your organization</p>
    </div>
  );
}
