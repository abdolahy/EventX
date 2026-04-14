import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  Calendar,
  CheckCircle,
  MessageSquare,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { UserActivity } from "../_types";

type Props = {
  userActivity: UserActivity;
  actionLoading: string | null;
  onBack: () => void;
  onWarn: () => void;
  onBan: () => void;
  onUnban: () => void;
};

export function UserProfileView({
  userActivity,
  actionLoading,
  onBack,
  onWarn,
  onBan,
  onUnban,
}: Props) {
  const { user, stats, events, comments } = userActivity;
  const busy = actionLoading === user.id;
  const isSuper = user.role === "SUPER_ADMIN";
  const label = user.username || `${user.firstName} ${user.lastName}`;
  const now = new Date();
  const timeoutActive =
    user.commentTimeoutUntil && new Date(user.commentTimeoutUntil) > now;
  const commentBanActive =
    user.commentBanUntil && new Date(user.commentBanUntil) > now;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="sm"
          onClick={onBack}
          className="border-white/20 text-white/70 hover:bg-white/10"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Moderation
        </Button>
      </div>

      <section className="glass-card rounded-3xl border border-white/10 p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="h-16 w-16 rounded-full bg-gradient-to-br from-[#FFD700]/20 to-[#FF6B35]/20 flex items-center justify-center shrink-0">
              <span className="text-xl font-bold text-[#FFD700]">
                {user.firstName?.[0] || user.username?.[0] || "U"}
              </span>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">{label}</h2>
              <p className="text-white/50">{user.email}</p>
              <div className="flex flex-wrap gap-2 mt-3">
                {user.isBanned && (
                  <Badge className="bg-red-500/20 text-red-400 border-red-500/30">
                    BANNED
                  </Badge>
                )}
                {timeoutActive && (
                  <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30">
                    TIMEOUT
                  </Badge>
                )}
                {commentBanActive && (
                  <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30">
                    COMMENT BAN
                  </Badge>
                )}
                <Badge variant="outline" className="border-white/20 text-white/70">
                  Score: {user.moderationScore}
                </Badge>
                <Badge variant="outline" className="border-white/20 text-white/70">
                  Offenses: {user.moderationOffenseCount}
                </Badge>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              className="bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 border-amber-500/30"
              disabled={busy || isSuper}
              onClick={onWarn}
            >
              <AlertTriangle className="w-4 h-4 mr-1" />
              Warn
            </Button>
            {user.isBanned ? (
              <Button
                size="sm"
                className="bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border-emerald-500/30"
                disabled={busy}
                onClick={onUnban}
              >
                <CheckCircle className="w-4 h-4 mr-1" />
                Unban
              </Button>
            ) : (
              <Button
                size="sm"
                className="bg-red-500/20 text-red-400 hover:bg-red-500/30 border-red-500/30"
                disabled={busy || isSuper}
                onClick={onBan}
              >
                <Ban className="w-4 h-4 mr-1" />
                Ban
              </Button>
            )}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-4 gap-4">
        <StatCard value={stats.totalEvents} label="Events" />
        <StatCard value={stats.totalComments} label="Comments" />
        <StatCard value={stats.totalBookings} label="Bookings" />
        <StatCard value={stats.deletedCommentCount} label="Deleted" highlight="red" />
      </div>

      <section className="glass-card rounded-3xl border border-white/10 p-6">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-[#FFD700]" />
          Events ({events.length})
        </h3>
        {events.length === 0 ? (
          <p className="text-sm text-white/50">No events created.</p>
        ) : (
          <div className="space-y-2 max-h-[15rem] overflow-y-auto pr-2">
            {events.map((event) => (
              <div
                key={event.id}
                className="bg-white/5 rounded-lg p-3 flex items-center justify-between"
              >
                <div>
                  <p className="text-sm font-medium text-white">{event.title}</p>
                  <p className="text-xs text-white/50">
                    {new Date(event.startTime).toLocaleString()}
                  </p>
                </div>
                <Badge variant="outline" className="text-xs border-white/20">
                  {event.status}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="glass-card rounded-3xl border border-white/10 p-6">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-[#FFD700]" />
          Comments ({comments.length})
        </h3>
        {comments.length === 0 ? (
          <p className="text-sm text-white/50">No comments made.</p>
        ) : (
          <div className="space-y-2 max-h-[15rem] overflow-y-auto pr-2">
            {comments.map((comment) => (
              <div key={comment.id} className="bg-white/5 rounded-lg p-3">
                <p className="text-xs text-[#FFD700] mb-1">{comment.event.title}</p>
                <p className="text-sm text-white/80">{comment.content}</p>
                <p className="text-xs text-white/40 mt-1">
                  {new Date(comment.createdAt).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function StatCard({
  value,
  label,
  highlight,
}: {
  value: number;
  label: string;
  highlight?: "red";
}) {
  return (
    <div className="glass-card rounded-2xl border border-white/10 p-4 text-center">
      <p
        className={`text-2xl font-bold ${highlight === "red" ? "text-red-400" : "text-[#FFD700]"}`}
      >
        {value}
      </p>
      <p className="text-xs text-white/50">{label}</p>
    </div>
  );
}
