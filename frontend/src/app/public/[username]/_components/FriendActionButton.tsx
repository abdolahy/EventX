"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle,
  Clock as ClockIcon,
  UserMinus,
  UserPlus,
} from "lucide-react";

interface Props {
  targetUserId: string;
  pendingRequests: any[];
  friends: any[];
  loading: boolean;
  onSendRequest: () => Promise<void>;
  onAcceptRequest: (friendshipId: string) => Promise<void>;
  onRejectRequest: (friendshipId: string) => Promise<void>;
  onRemoveFriend: () => Promise<void>;
}

export function FriendActionButton({
  targetUserId,
  pendingRequests,
  friends,
  loading,
  onSendRequest,
  onAcceptRequest,
  onRejectRequest,
  onRemoveFriend,
}: Props) {
  const [actionLoading, setActionLoading] = useState(false);

  const isFriend = friends.some((f) => f.friend.id === targetUserId);
  const sentPending = pendingRequests.find(
    (r) => r.receiverId === targetUserId && r.status === "PENDING",
  );
  const receivedPending = pendingRequests.find(
    (r) => r.requesterId === targetUserId && r.status === "PENDING",
  );

  const isLoading = loading || actionLoading;

  const runAction = async (fn: () => Promise<void>) => {
    setActionLoading(true);
    try {
      await fn();
    } finally {
      setActionLoading(false);
    }
  };

  if (isFriend) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex gap-2"
      >
        <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30 flex items-center gap-1">
          <CheckCircle className="w-4 h-4" />
          Friends
        </Badge>
        <Button
          onClick={() => runAction(onRemoveFriend)}
          disabled={isLoading}
          variant="outline"
          className="border-red-500/30 text-red-400 hover:bg-red-500/10"
        >
          <UserMinus className="w-4 h-4 mr-2" />
          {actionLoading ? "Removing..." : "Remove Friend"}
        </Button>
      </motion.div>
    );
  }

  if (sentPending) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
        <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 flex items-center gap-1">
          <ClockIcon className="w-4 h-4" />
          Request Pending
        </Badge>
      </motion.div>
    );
  }

  if (receivedPending) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex gap-2"
      >
        <Button
          onClick={() => runAction(() => onAcceptRequest(receivedPending.id))}
          disabled={isLoading}
          className="bg-gradient-to-r from-emerald-500 to-emerald-600 hover:opacity-90"
        >
          <CheckCircle className="w-4 h-4 mr-2" />
          {actionLoading ? "Accepting..." : "Accept Request"}
        </Button>
        <Button
          onClick={() => runAction(() => onRejectRequest(receivedPending.id))}
          disabled={isLoading}
          variant="outline"
          className="border-red-500/30 text-red-400 hover:bg-red-500/10"
        >
          {actionLoading ? "Rejecting..." : "Reject"}
        </Button>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
      <Button
        onClick={() => runAction(onSendRequest)}
        disabled={isLoading}
        className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] hover:opacity-90 text-[var(--color-accent-contrast)] font-bold"
      >
        <UserPlus className="w-4 h-4 mr-2" />
        {actionLoading ? "Sending..." : "Add Friend"}
      </Button>
    </motion.div>
  );
}
