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
      className="border border-[var(--color-border)] bg-[var(--color-surface)] p-5 flex items-center justify-between"
    >
      <div className="flex items-center gap-3">
        <button 
          onClick={handleViewProfile}
          className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 flex items-center justify-center hover:ring-2 hover:ring-[var(--color-accent)]/50 transition-all"
        >
          {request.user.avatarUrl ? (
            <Image
              src={request.user.avatarUrl}
              alt={`${request.user.firstName} ${request.user.lastName} avatar`}
              width={48}
              height={48}
              unoptimized
              className="h-full w-full rounded-full object-cover"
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
          <p className="text-sm text-white/50">@{request.user.username || request.user.id.slice(0, 8)}</p>
        </div>
      </div>
      <div className="flex gap-2">
        <Button
          size="sm"
          onClick={() => onAction(request.id, "approve")}
          disabled={isLoading}
          className="bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border-0"
        >
          {isLoading ? <iconRegistry.loader className="w-4 h-4 animate-spin" /> : <iconRegistry.check className="w-4 h-4" />}
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => onAction(request.id, "reject")}
          disabled={isLoading}
          className="border-white/10 text-white/60 hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/30"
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
      className="border border-[var(--color-border)] bg-[var(--color-surface)] p-4 flex items-center gap-4"
    >
      <button 
        onClick={handleViewProfile}
        className="w-12 h-12 rounded-full bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 flex items-center justify-center shrink-0 hover:ring-2 hover:ring-[var(--color-accent)]/50 transition-all"
      >
        {member.user.avatarUrl ? (
          <Image
            src={member.user.avatarUrl}
            alt={`${member.user.firstName} ${member.user.lastName} avatar`}
            width={48}
            height={48}
            unoptimized
            className="h-full w-full rounded-full object-cover"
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
        <p className="text-sm text-white/50 truncate">@{member.user.username || member.user.id.slice(0, 8)}</p>
      </div>
      <div className="flex items-center gap-2">
        <Badge className={cn(
          "text-[10px] font-bold",
          member.role === "OWNER"
            ? "bg-[var(--color-accent)]/20 text-[var(--color-accent)] border-[var(--color-accent)]/30"
            : "bg-white/10 text-white/60 border-white/20"
        )}>
          {member.role}
        </Badge>
        {canRemove && onRemove && member.role !== "OWNER" && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => onRemove(member.id)}
            disabled={actionLoading === member.id}
            className="border-white/10 text-white/60 hover:bg-red-500/20 hover:text-red-400 hover:border-red-500/30 h-8 w-8 p-0"
          >
            {actionLoading === member.id ? (
              // <Loader2 className="w-4 h-4 animate-spin" />
              <iconRegistry.loader className="w-4 h-4 animate-spin" />
            ) : (
              // <Trash2 className="w-4 h-4" />
              <iconRegistry.trash className="w-4 h-4 "/>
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
    <div className=" bg-[var(--color-surface)] border border-[var(--color-border)] p-16 text-center border-dashed border-white/20">
      <div className="h-20 w-20 rounded-full bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 flex items-center justify-center mx-auto mb-6">
        <iconRegistry.users className="h-10 w-10 text-[var(--color-accent)]" />
      </div>
      <h3 className="text-xl font-bold text-white mb-2">No members yet</h3>
      <p className="text-[var(--color-text-muted)]">Members will appear here once they join your organization</p>
    </div>
  );
}
