import {
  Clock,
  MapPin,
  MessageSquare,
  RefreshCw,
  Trash2,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { BackendComment, BackendEvent } from "@/lib/api";
import { AdminSubHeader } from "./AdminSubHeader";

type Props = {
  event: BackendEvent;
  comments: BackendComment[];
  loading: boolean;
  onBack: () => void;
  onRefresh: () => void;
  onLogout: () => void;
  onDeleteComment: (commentId: string) => void;
};

export function EventDetailView({
  event,
  comments,
  loading,
  onBack,
  onRefresh,
  onLogout,
  onDeleteComment,
}: Props) {
  return (
    <div className="min-h-screen bg-[#1a100a] text-white relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-[#1a100a] via-[#0d1220] to-[#1a0f2e]" />
      <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-[#FFD700]/5 rounded-full blur-[120px]" />

      <AdminSubHeader
        title={event.title}
        subtitle="Event Details"
        onBack={onBack}
        onRefresh={onRefresh}
        onLogout={onLogout}
      />

      <div className="relative z-10 container mx-auto px-4 py-6 max-w-5xl">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <RefreshCw className="w-8 h-8 animate-spin text-white/50" />
          </div>
        ) : (
          <div className="space-y-6">
            <div className="glass-card border border-white/10 rounded-2xl p-6">
              <h2 className="text-lg font-semibold mb-2">Event Information</h2>
              <p className="text-white/50">{event.description || "No description"}</p>
              <div className="flex flex-wrap gap-4 mt-4 text-sm">
                <span className="flex items-center gap-1 text-white/50">
                  <Clock className="w-4 h-4" />
                  {new Date(event.startTime).toLocaleString()}
                </span>
                <span className="flex items-center gap-1 text-white/50">
                  <MapPin className="w-4 h-4" />
                  {event.locationType === "ONLINE"
                    ? "Online"
                    : event.location || "Physical Location"}
                </span>
                <span className="text-white/50">Type: {event.type}</span>
                <span className="text-white/50">Status: {event.status}</span>
                {event.capacity && (
                  <span className="text-white/50">
                    Capacity: {event.remainingCapacity} / {event.capacity} remaining
                  </span>
                )}
              </div>
            </div>

            <div className="glass-card border border-white/10 rounded-2xl p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Comments ({comments.length})
              </h2>
              {comments.length === 0 ? (
                <p className="text-white/50">No comments yet.</p>
              ) : (
                <div className="space-y-4">
                  {comments.map((comment) => (
                    <div
                      key={comment.id}
                      className="border border-white/10 rounded-2xl p-4"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-[#FFD700]/10 flex items-center justify-center">
                            <User className="w-4 h-4 text-[#FFD700]" />
                          </div>
                          <div>
                            <p className="font-medium text-sm">{comment.username}</p>
                            <p className="text-xs text-white/50">
                              {new Date(comment.createdAt).toLocaleString()}
                            </p>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => onDeleteComment(comment.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                      <p className="mt-3 text-sm">{comment.content}</p>
                      {comment.voteScore !== undefined && (
                        <p className="mt-2 text-xs text-white/50">
                          Score: {comment.voteScore} votes
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
