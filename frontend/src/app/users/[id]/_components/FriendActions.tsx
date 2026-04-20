"use client";

// Friendship button cluster shown on another user's profile.
// Renders the correct action based on the current friendship status:
//   none → "Add Friend"; pending → "Request Sent"; received_pending →
//   Accept/Reject; friends → "Friends" (click to remove).

import { Clock, Loader2, UserCheck, UserPlus, UserX } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { FriendshipRequest } from "@/lib/api";
import type { FriendshipStatus } from "@/hooks/useFriendships";

type Props = {
  profileId: string;
  status: FriendshipStatus;
  loading: boolean;
  pendingRequests: FriendshipRequest[];
  onSend: (id: string) => void;
  onAccept: (requestId: string) => void;
  onReject: (requestId: string) => void;
  onRemove: (id: string) => void;
};

export function FriendActions({
  profileId,
  status,
  loading,
  pendingRequests,
  onSend,
  onAccept,
  onReject,
  onRemove,
}: Props) {
  if (status === "none") {
    return (
      <Button
        onClick={() => onSend(profileId)}
        disabled={loading}
        className="bg-gradient-to-r from-[var(--color-success)] to-[var(--color-success)] hover:opacity-90 text-white font-bold"
      >
        {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <UserPlus className="w-4 h-4 mr-2" />}
        Add Friend
      </Button>
    );
  }

  if (status === "pending") {
    return (
      <Button disabled variant="outline" className="border-[var(--color-warning)]/30 text-[var(--color-warning)] bg-[var(--color-warning)]/10">
        <Clock className="w-4 h-4 mr-2" />
        Request Sent
      </Button>
    );
  }

  if (status === "received_pending") {
    const incoming = pendingRequests.find((r) => r.requesterId === profileId);
    return (
      <div className="flex gap-2">
        <Button
          onClick={() => incoming && onAccept(incoming.id)}
          disabled={loading || !incoming}
          className="flex-1 bg-gradient-to-r from-[var(--color-success)] to-[var(--color-success)] hover:opacity-90 text-white font-bold"
        >
          {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <UserCheck className="w-4 h-4 mr-2" />}
          Accept
        </Button>
        <Button
          onClick={() => incoming && onReject(incoming.id)}
          disabled={loading || !incoming}
          variant="outline"
          className="border-red-500/30 text-red-400 hover:bg-red-500/10"
        >
          <UserX className="w-4 h-4" />
        </Button>
      </div>
    );
  }

  // friends
  return (
    <Button
      onClick={() => onRemove(profileId)}
      disabled={loading}
      variant="outline"
      className="border-[var(--color-accent)]/30 text-[var(--color-accent)] hover:bg-[var(--color-accent)]/10"
    >
      {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <UserCheck className="w-4 h-4 mr-2" />}
      Friends
    </Button>
  );
}
