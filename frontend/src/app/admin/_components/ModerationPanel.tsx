import {
  AlertTriangle,
  Ban,
  CheckCircle,
  Eye,
  Flag,
  Loader2,
  MessageSquare,
  RefreshCw,
  Shield,
  Trash2,
  Undo2,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type {
  AdminDeletedComment,
  AdminFlaggedComment,
  AdminModerationReport,
  AdminModerationUser,
} from "@/lib/api";

type Props = {
  users: AdminModerationUser[];
  flaggedComments: AdminFlaggedComment[];
  reports: AdminModerationReport[];
  deletedComments: AdminDeletedComment[];
  messageReports: AdminModerationReport[];
  userActionLoading: string | null;
  commentActionLoading: string | null;
  onViewUser: (userId: string) => void;
  onWarnUser: (user: AdminModerationUser) => void;
  onBanUser: (user: AdminModerationUser) => void;
  onUnbanUser: (user: AdminModerationUser) => void;
  onRevertUser: (user: AdminModerationUser, resetHistory: boolean) => void;
  onRevertUserById: (userId: string, label: string) => void;
  onRestoreComment: (commentId: string) => void;
  onUpdateReportStatus: (
    id: string,
    status: "OPEN" | "REVIEWED" | "RESOLVED",
  ) => void;
};

function userLabel(user: AdminModerationUser): string {
  return user.username || `${user.firstName} ${user.lastName}`;
}

function getRestrictions(user: AdminModerationUser) {
  const now = Date.now();
  const timeoutActive = Boolean(
    user.commentTimeoutUntil && new Date(user.commentTimeoutUntil).getTime() > now,
  );
  const commentBanActive = Boolean(
    user.commentBanUntil && new Date(user.commentBanUntil).getTime() > now,
  );
  return {
    timeoutActive,
    commentBanActive,
    hasAny: user.isBanned || timeoutActive || commentBanActive,
  };
}

export function ModerationPanel(props: Props) {
  return (
    <div className="space-y-6">
      <UsersSection {...props} />
      <FlaggedSection {...props} />
      <DeletedSection {...props} />
      {props.messageReports.length > 0 && (
        <MessageReportsSection messageReports={props.messageReports} />
      )}
    </div>
  );
}

function UsersSection({
  users,
  userActionLoading,
  onViewUser,
  onWarnUser,
  onBanUser,
  onUnbanUser,
  onRevertUser,
}: Props) {
  const bannedUsers = users.filter((u) => u.isBanned);
  const activeModerationUsers = users.filter((u) => getRestrictions(u).hasAny);

  return (
    <section className="glass-card rounded-3xl border border-white/10 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-red-500/20 flex items-center justify-center">
            <Shield className="w-5 h-5 text-red-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Users Moderation</h2>
            <p className="text-sm text-white/50">
              {bannedUsers.length} site bans • {activeModerationUsers.length} active
              restrictions • {users.length} total users
            </p>
          </div>
        </div>
      </div>

      {users.length === 0 ? (
        <div className="text-center py-8">
          <div className="h-16 w-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
            <Users className="w-8 h-8 text-white/30" />
          </div>
          <p className="text-sm text-white/50">No users found.</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-[24rem] overflow-y-auto pr-2">
          {users.map((user) => {
            const busy = userActionLoading === user.id;
            const isSuper = user.role === "SUPER_ADMIN";
            const { timeoutActive, commentBanActive, hasAny } = getRestrictions(user);
            const label = userLabel(user);

            return (
              <div
                key={user.id}
                className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center justify-between gap-4 hover:border-white/20 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-br from-[#FFD700]/20 to-[#FF6B35]/20 flex items-center justify-center shrink-0">
                    <span className="text-sm font-bold text-[#FFD700]">
                      {user.firstName?.[0] || user.username?.[0] || "U"}
                    </span>
                  </div>
                  <div>
                    <p
                      className="font-medium text-white cursor-pointer hover:text-[#FFD700] hover:underline"
                      onClick={() => onViewUser(user.id)}
                    >
                      {label}
                    </p>
                    <p className="text-xs text-white/50">{user.email}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs bg-white/10 px-2 py-0.5 rounded text-white/70">
                        Score: {user.moderationScore}
                      </span>
                      <span className="text-xs bg-white/10 px-2 py-0.5 rounded text-white/70">
                        Offenses: {user.moderationOffenseCount}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {user.isBanned && (
                        <Badge className="bg-red-500/20 text-red-400 border-red-500/30 text-xs">
                          SITE BAN
                        </Badge>
                      )}
                      {commentBanActive && (
                        <Badge className="bg-orange-500/20 text-orange-400 border-orange-500/30 text-xs">
                          COMMENT BAN
                        </Badge>
                      )}
                      {timeoutActive && (
                        <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 text-xs">
                          TIMEOUT
                        </Badge>
                      )}
                      {!hasAny && (
                        <Badge
                          variant="outline"
                          className="border-emerald-500/30 text-emerald-400 text-xs"
                        >
                          No Restrictions
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-wrap justify-end">
                  <Button
                    size="sm"
                    className="bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 border-amber-500/30"
                    disabled={busy || isSuper}
                    onClick={() => onWarnUser(user)}
                  >
                    {busy ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 mr-1" />
                    )}
                    Warn
                  </Button>
                  {user.isBanned ? (
                    <Button
                      size="sm"
                      className="bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border-emerald-500/30"
                      disabled={busy}
                      onClick={() => onUnbanUser(user)}
                    >
                      {busy ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <CheckCircle className="w-4 h-4 mr-1" />
                      )}
                      Unban
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      className="bg-red-500/20 text-red-400 hover:bg-red-500/30 border-red-500/30"
                      disabled={busy || isSuper}
                      onClick={() => onBanUser(user)}
                    >
                      {busy ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Ban className="w-4 h-4 mr-1" />
                      )}
                      Ban
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-white/20 text-white/70 hover:bg-white/10"
                    disabled={busy || isSuper || !hasAny}
                    onClick={() => onRevertUser(user, false)}
                  >
                    {busy ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Undo2 className="w-4 h-4 mr-1" />
                    )}
                    Revert
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-white/20 text-white/70 hover:bg-white/10"
                    disabled={busy || isSuper}
                    onClick={() => onRevertUser(user, true)}
                  >
                    {busy ? "..." : "Reset History"}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function FlaggedSection({
  flaggedComments,
  reports,
  userActionLoading,
  commentActionLoading,
  onUpdateReportStatus,
  onRestoreComment,
  onRevertUserById,
}: Props) {
  const total = flaggedComments.length + reports.length;

  return (
    <section className="glass-card rounded-3xl border border-white/10 p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="h-10 w-10 rounded-xl bg-orange-500/20 flex items-center justify-center">
          <Flag className="w-5 h-5 text-orange-400" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Flagged Comments</h2>
          <p className="text-sm text-white/50">
            {total} items (auto + user reports)
          </p>
        </div>
      </div>

      {total === 0 ? (
        <div className="text-center py-8">
          <div className="h-16 w-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-emerald-400/50" />
          </div>
          <p className="text-sm text-white/50">No flagged comments or reports.</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-[24rem] overflow-y-auto pr-2">
          {reports.map((report) => (
            <div
              key={report.id}
              className="bg-white/5 border border-white/10 rounded-xl p-4 hover:border-white/20 transition-colors border-l-4 border-l-purple-500"
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30 text-xs">
                    USER REPORT
                  </Badge>
                  <Badge
                    className={cn(
                      "text-xs",
                      report.status === "OPEN"
                        ? "bg-amber-500/20 text-amber-400 border-amber-500/30"
                        : report.status === "RESOLVED"
                          ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                          : "bg-blue-500/20 text-blue-400 border-blue-500/30",
                    )}
                  >
                    {report.status}
                  </Badge>
                  <span className="text-xs text-white/50">
                    {new Date(report.createdAt).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3 mb-3">
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center shrink-0">
                  <span className="text-xs font-bold text-purple-400">
                    {report.reporter.firstName?.[0] ||
                      report.reporter.username?.[0] ||
                      "R"}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-white">
                    Reported by:{" "}
                    {report.reporter.username ||
                      `${report.reporter.firstName} ${report.reporter.lastName}`}
                  </p>
                  <p className="text-xs text-white/50">{report.reporter.email}</p>
                </div>
              </div>

              <div className="bg-white/5 rounded-lg p-3 mb-3">
                <p className="text-xs text-white/50 mb-1">Report Reason:</p>
                <p className="text-sm text-white/80">{report.reason}</p>
              </div>

              {!!report.target && (
                <div className="bg-white/5 rounded-lg p-3 mb-3">
                  <p className="text-xs text-white/50 mb-1">Reported Content:</p>
                  <p className="text-sm text-white/80 line-clamp-2">
                    {(report.target as { content?: string }).content ||
                      "Content unavailable"}
                  </p>
                </div>
              )}

              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  className="bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border-emerald-500/30"
                  onClick={() => onUpdateReportStatus(report.id, "RESOLVED")}
                >
                  <CheckCircle className="w-4 h-4 mr-1" />
                  Resolve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-white/20 text-white/70 hover:bg-white/10"
                  onClick={() => onUpdateReportStatus(report.id, "REVIEWED")}
                >
                  <Eye className="w-4 h-4 mr-1" />
                  Review
                </Button>
              </div>
            </div>
          ))}

          {flaggedComments.map((item) => {
            const flaggedComment = item.comment;
            const user = item.user;
            const label =
              user.username || `${user.firstName} ${user.lastName}`;
            const busy = userActionLoading === user.id;

            return (
              <div
                key={item.id}
                className="bg-white/5 border border-white/10 rounded-xl p-4 hover:border-white/20 transition-colors"
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    <Badge
                      className={cn(
                        "text-xs",
                        item.action === "SITE_BAN"
                          ? "bg-red-500/20 text-red-400 border-red-500/30"
                          : item.action === "COMMENT_BAN"
                            ? "bg-orange-500/20 text-orange-400 border-orange-500/30"
                            : item.action === "TIMEOUT"
                              ? "bg-amber-500/20 text-amber-400 border-amber-500/30"
                              : "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
                      )}
                    >
                      {item.action || "FLAGGED"}
                    </Badge>
                    <span className="text-xs text-white/50">
                      {new Date(item.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-3 mb-3">
                  <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[#FFD700]/20 to-[#FF6B35]/20 flex items-center justify-center shrink-0">
                    <span className="text-xs font-bold text-[#FFD700]">
                      {user.firstName?.[0] || user.username?.[0] || "U"}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{label}</p>
                    <p className="text-xs text-white/50">{user.email}</p>
                  </div>
                </div>

                <div className="bg-white/5 rounded-lg p-3 mb-3">
                  <p className="text-xs text-white/50 mb-1">Reason:</p>
                  <p className="text-sm text-white/80">
                    {item.reason || "No reason provided"}
                  </p>
                </div>

                {flaggedComment && (
                  <div className="bg-white/5 rounded-lg p-3 mb-3">
                    <p className="text-xs text-white/50 mb-1">
                      On event:{" "}
                      <span className="text-[#FFD700]">
                        {flaggedComment.event.title}
                      </span>
                    </p>
                    {flaggedComment?.content && (
                      <p className="text-sm text-white/80 line-clamp-2">
                        {flaggedComment.content}
                      </p>
                    )}
                  </div>
                )}

                <div className="flex items-center gap-2">
                  {flaggedComment?.isDeleted && (
                    <Button
                      size="sm"
                      className="bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border-emerald-500/30"
                      disabled={commentActionLoading === flaggedComment.id}
                      onClick={() => onRestoreComment(flaggedComment.id)}
                    >
                      {commentActionLoading === flaggedComment.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <RefreshCw className="w-4 h-4 mr-1" />
                      )}
                      Restore
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    className="border-white/20 text-white/70 hover:bg-white/10"
                    disabled={busy}
                    onClick={() => onRevertUserById(user.id, label)}
                  >
                    {busy ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Undo2 className="w-4 h-4 mr-1" />
                    )}
                    Revert User
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function DeletedSection({
  deletedComments,
  commentActionLoading,
  onRestoreComment,
}: Props) {
  return (
    <section className="glass-card rounded-3xl border border-white/10 p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="h-10 w-10 rounded-xl bg-red-500/20 flex items-center justify-center">
          <Trash2 className="w-5 h-5 text-red-400" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Deleted Comments</h2>
          <p className="text-sm text-white/50">
            {deletedComments.length} manually removed
          </p>
        </div>
      </div>

      {deletedComments.length === 0 ? (
        <div className="text-center py-8">
          <div className="h-16 w-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
            <MessageSquare className="w-8 h-8 text-white/30" />
          </div>
          <p className="text-sm text-white/50">No deleted comments found.</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-[20rem] overflow-y-auto pr-2">
          {deletedComments.map((entry) => {
            const busy = commentActionLoading === entry.comment.id;
            return (
              <div
                key={entry.id}
                className="bg-white/5 border border-white/10 rounded-xl p-4 hover:border-white/20 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs text-[#FFD700]">
                        {entry.comment.event.title}
                      </span>
                      <span className="text-xs text-white/30">•</span>
                      <span className="text-xs text-white/50">
                        {new Date(entry.deletedAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-sm text-white/80 line-clamp-2">
                      {entry.comment.content}
                    </p>
                    <p className="text-xs text-white/50 mt-2">
                      by {entry.comment.username}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    className="bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border-emerald-500/30 shrink-0"
                    disabled={busy}
                    onClick={() => onRestoreComment(entry.comment.id)}
                  >
                    {busy ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <RefreshCw className="w-4 h-4 mr-1" />
                    )}
                    Restore
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function MessageReportsSection({
  messageReports,
}: {
  messageReports: AdminModerationReport[];
}) {
  return (
    <section className="glass-card rounded-3xl border border-white/10 p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="h-10 w-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
          <AlertTriangle className="w-5 h-5 text-amber-400" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Reported Messages</h2>
          <p className="text-sm text-white/50">
            {messageReports.length} user reports
          </p>
        </div>
      </div>

      <div className="space-y-3 max-h-[20rem] overflow-y-auto pr-2">
        {messageReports.map((report) => (
          <div
            key={report.id}
            className="bg-white/5 border border-white/10 rounded-xl p-4 hover:border-white/20 transition-colors"
          >
            <div className="flex items-center gap-2 mb-2">
              <Badge
                className={cn(
                  "text-xs",
                  report.status === "OPEN"
                    ? "bg-amber-500/20 text-amber-400 border-amber-500/30"
                    : report.status === "RESOLVED"
                      ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                      : "bg-red-500/20 text-red-400 border-red-500/30",
                )}
              >
                {report.status}
              </Badge>
              <span className="text-xs text-white/50">
                {new Date(report.createdAt).toLocaleString()}
              </span>
            </div>
            <p className="text-xs text-white/50 mb-1">
              Reason: <span className="text-white/80">{report.reason}</span>
            </p>
            <div className="bg-white/5 rounded-lg p-3">
              <p className="text-sm text-white/80">
                {(report.target as { content?: string } | null)?.content ||
                  "Message content unavailable"}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
