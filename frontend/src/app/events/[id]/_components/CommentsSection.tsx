"use client";

// Comments section for the event detail page.
// Owns all comment-related state, network calls, and UI. Extracted from
// page.tsx so the page can stay focused on the event itself.

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { toast } from "sonner";
import {
  Loader2,
  MessageSquare,
  Reply,
  Pencil,
  Trash2,
  ThumbsUp,
  ThumbsDown,
  Flag,
} from "lucide-react";
import { commentsApi, reportsApi, type BackendComment } from "@/lib/api";
import { getImageUrl } from "@/lib/api/profile";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";

const COMMENTS_PAGE_SIZE = 6;
const DELETED_MESSAGE_TEXT = "deleted message";
const LEGACY_DELETED_COMMENT_TEXT = "deleted comment";

const isDeletedComment = (
  comment: Pick<BackendComment, "isDeleted" | "content">,
) => {
  const normalizedContent = comment.content.trim().toLowerCase();
  return (
    Boolean(comment.isDeleted) ||
    normalizedContent === LEGACY_DELETED_COMMENT_TEXT ||
    normalizedContent === DELETED_MESSAGE_TEXT
  );
};

type Props = {
  eventId: string;
};

// Recursively updates a single comment inside the nested reply tree.
const patchCommentTree = (
  list: BackendComment[],
  commentId: string,
  updater: (comment: BackendComment) => BackendComment,
): BackendComment[] =>
  list.map((comment) => {
    if (comment.id === commentId) return updater(comment);
    if (comment.replies?.length) {
      return { ...comment, replies: patchCommentTree(comment.replies, commentId, updater) };
    }
    return comment;
  });

const addReplyToTree = (
  list: BackendComment[],
  parentId: string,
  reply: BackendComment,
): BackendComment[] =>
  list.map((comment) => {
    if (comment.id === parentId) {
      return {
        ...comment,
        replies: [...(comment.replies ?? []), { ...reply, replies: reply.replies ?? [] }],
      };
    }
    if (comment.replies?.length) {
      return { ...comment, replies: addReplyToTree(comment.replies, parentId, reply) };
    }
    return comment;
  });

const findCommentById = (
  list: BackendComment[],
  commentId: string,
): BackendComment | null => {
  for (const comment of list) {
    if (comment.id === commentId) return comment;
    const nested = comment.replies?.length ? findCommentById(comment.replies, commentId) : null;
    if (nested) return nested;
  }
  return null;
};

const formatCommentDate = (s: string) =>
  new Date(s).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

export function CommentsSection({ eventId }: Props) {
  const { user } = useAuth();
  const router = useRouter();

  const [comments, setComments] = useState<BackendComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const [commentText, setCommentText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [replySubmitting, setReplySubmitting] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [editSubmitting, setEditSubmitting] = useState(false);

  const [expandedThreads, setExpandedThreads] = useState<Record<string, boolean>>({});
  const [votingIds, setVotingIds] = useState<Record<string, boolean>>({});
  const [reportingIds, setReportingIds] = useState<Record<string, boolean>>({});

  // Initial load + reload when the viewer changes (vote state is user-scoped).
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        const response = await commentsApi.listByEvent(eventId, 1, COMMENTS_PAGE_SIZE, user?.id);
        if (cancelled) return;
        setComments(response.data);
        setPage(response.meta.page);
        setHasNextPage(response.meta.hasNextPage);
        setExpandedThreads({});
      } catch {
        if (cancelled) return;
        setComments([]);
        setPage(1);
        setHasNextPage(false);
        setExpandedThreads({});
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [eventId, user]);

  const requireLogin = (message: string) => {
    toast.error(message);
    router.push("/login");
  };

  const goToUserProfile = (username: string | null) => {
    if (username) router.push(`/public/${username}`);
  };

  const handleSubmit = async () => {
    const content = commentText.trim();
    if (!content) return toast.error("Comment cannot be empty");
    if (!user) return requireLogin("Please log in to comment");

    setSubmitting(true);
    try {
      const created = await commentsApi.create({ eventId, userId: user.id, content });
      setCommentText("");
      // Moderation may soft-delete the comment server-side; don't add it to the list if flagged.
      if (isDeletedComment(created)) {
        toast.error(
          created.moderationReason
            ? `Comment removed: ${created.moderationReason}`
            : "Your comment was removed by moderation",
        );
      } else {
        setComments((prev) => [{ ...created, replies: [] }, ...prev]);
        toast.success("Comment posted");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to post comment");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReplySubmit = async (parentId: string) => {
    const content = replyText.trim();
    if (!content) return toast.error("Reply cannot be empty");
    if (!user) return requireLogin("Please log in to reply");

    setReplySubmitting(true);
    try {
      const created = await commentsApi.create({ eventId, userId: user.id, content, parentId });
      setReplyText("");
      setReplyingToId(null);
      // Moderation may soft-delete the reply server-side; don't add it to the list if flagged.
      if (isDeletedComment(created)) {
        toast.error(
          created.moderationReason
            ? `Reply removed: ${created.moderationReason}`
            : "Your reply was removed by moderation",
        );
      } else {
        setComments((prev) => addReplyToTree(prev, parentId, created));
        setExpandedThreads((prev) => ({ ...prev, [parentId]: true }));
        toast.success("Reply posted");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to post reply");
    } finally {
      setReplySubmitting(false);
    }
  };

  const startEdit = (comment: BackendComment) => {
    setEditingId(comment.id);
    setEditText(comment.content);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText("");
  };

  const handleEdit = async (commentId: string) => {
    const content = editText.trim();
    if (!content) return toast.error("Comment cannot be empty");
    if (!user) return toast.error("Please log in to edit comments");

    setEditSubmitting(true);
    try {
      const updated = await commentsApi.update(commentId, { userId: user.id, content });
      setComments((prev) =>
        patchCommentTree(prev, commentId, (c) => ({
          ...c,
          content: updated.content,
          updatedAt: updated.updatedAt,
        })),
      );
      cancelEdit();
      toast.success("Comment updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to edit comment");
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleDelete = async (commentId: string) => {
    if (!user) return;
    setDeletingId(commentId);
    try {
      await commentsApi.remove(commentId, user.id);
      // Soft-delete: keep the node in place so replies stay visible.
      setComments((prev) =>
        patchCommentTree(prev, commentId, (c) => ({
          ...c,
          isDeleted: true,
          content: DELETED_MESSAGE_TEXT,
        })),
      );
      if (editingId === commentId) cancelEdit();
      if (replyingToId === commentId) {
        setReplyingToId(null);
        setReplyText("");
      }
      toast.success("Comment deleted");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete comment");
    } finally {
      setDeletingId(null);
    }
  };

  const handleLoadMore = async () => {
    if (loadingMore || !hasNextPage) return;
    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      const response = await commentsApi.listByEvent(eventId, nextPage, COMMENTS_PAGE_SIZE, user?.id);
      setComments((prev) => [...prev, ...response.data]);
      setPage(response.meta.page);
      setHasNextPage(response.meta.hasNextPage);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load more comments");
    } finally {
      setLoadingMore(false);
    }
  };

  const handleVote = async (commentId: string, direction: -1 | 1) => {
    if (!user) return requireLogin("Please log in to vote");

    // Clicking the same direction again clears the vote.
    const target = findCommentById(comments, commentId);
    const currentVote = target?.userVote ?? 0;
    const nextVote = currentVote === direction ? 0 : direction;

    setVotingIds((prev) => ({ ...prev, [commentId]: true }));
    try {
      const result = await commentsApi.vote(commentId, {
        userId: user.id,
        value: nextVote as -1 | 0 | 1,
      });
      setComments((prev) =>
        patchCommentTree(prev, commentId, (c) => ({
          ...c,
          voteScore: result.voteScore,
          userVote: result.userVote,
        })),
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to vote on comment");
    } finally {
      setVotingIds((prev) => ({ ...prev, [commentId]: false }));
    }
  };

  const handleReport = async (commentId: string) => {
    if (!user) return requireLogin("Please log in to report comments");

    const reason = window.prompt("Why are you reporting this comment?");
    if (!reason || !reason.trim()) return;

    setReportingIds((prev) => ({ ...prev, [commentId]: true }));
    try {
      const report = await reportsApi.reportComment(commentId, {
        reporterUserId: user.id,
        reason: reason.trim(),
      });
      toast[report.alreadyReported ? "info" : "success"](
        report.alreadyReported ? "You already reported this comment" : "Comment reported",
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to report comment");
    } finally {
      setReportingIds((prev) => ({ ...prev, [commentId]: false }));
    }
  };

  const toggleThread = (commentId: string) =>
    setExpandedThreads((prev) => ({ ...prev, [commentId]: !prev[commentId] }));

  const openReplyEditor = (commentId: string) => {
    setReplyingToId((prev) => (prev === commentId ? null : commentId));
    setReplyText("");
    setExpandedThreads((prev) => ({ ...prev, [commentId]: true }));
  };

  const renderComment = (comment: BackendComment, depth = 0) => {
    const isDeleted = isDeletedComment(comment);
    const isAuthor = Boolean(user && comment.userId === user.id);
    const isAdmin = user?.role === "SUPER_ADMIN";
    const canManage = Boolean(user && isAuthor && !isDeleted);
    const canAdminDelete = Boolean(user && isAdmin && !isAuthor && !isDeleted);
    const isEditing = editingId === comment.id;
    const replies = comment.replies ?? [];
    const hasReplies = replies.length > 0;
    const threadExpanded = Boolean(expandedThreads[comment.id]);
    const voteScore = comment.voteScore ?? 0;
    const userVote = comment.userVote ?? 0;
    const voteLoading = Boolean(votingIds[comment.id]);
    const reportLoading = Boolean(reportingIds[comment.id]);

    // Deleted comments remain visible to everyone as a neutral placeholder.
    if (isDeleted) {
      return (
        <div
          key={comment.id}
          className={`${depth > 0 ? "mt-3" : ""} rounded-xl border border-white/10 bg-white/5 p-4`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              {/* Avatar */}
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 flex items-center justify-center overflow-hidden shrink-0">
                {getImageUrl(comment.avatarUrl) ? (
                  <Image
                    src={getImageUrl(comment.avatarUrl)!}
                    alt={`${comment.username} avatar`}
                    width={32}
                    height={32}
                    unoptimized
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-xs font-bold text-[var(--color-accent)]">
                    {comment.username?.[0] || "U"}
                  </span>
                )}
              </div>
              <div>
                {comment.userId ? (
                  <button
                    type="button"
                    className="text-sm font-semibold text-white/70 hover:text-[var(--color-accent)] transition-colors"
                    onClick={() => goToUserProfile(comment.username)}
                  >
                    {comment.username}
                  </button>
                ) : (
                  <p className="text-sm font-semibold text-white/70">{comment.username}</p>
                )}
                <p className="text-xs text-white/40">{formatCommentDate(comment.createdAt)}</p>
              </div>
            </div>
          </div>

          <p className="mt-2 text-sm text-white/40 italic">{DELETED_MESSAGE_TEXT}</p>
          {hasReplies && (
            <>
              <div className="mt-2">
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-7 px-2 text-xs"
                  onClick={() => toggleThread(comment.id)}
                >
                  {threadExpanded
                    ? "Hide replies"
                    : `Show ${replies.length} repl${replies.length === 1 ? "y" : "ies"}`}
                </Button>
              </div>
              {threadExpanded && (
                <div className="mt-3 pl-4 border-l border-border">
                  {replies.map((reply) => renderComment(reply, depth + 1))}
                </div>
              )}
            </>
          )}
        </div>
      );
    }

    return (
      <div
        key={comment.id}
        className={`${depth > 0 ? "mt-3" : ""} rounded-xl border border-white/10 bg-white/5 p-4`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {/* Avatar */}
            <div className="h-8 w-8 rounded-full bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20 flex items-center justify-center overflow-hidden shrink-0">
              {getImageUrl(comment.avatarUrl) ? (
                <Image
                  src={getImageUrl(comment.avatarUrl)!}
                  alt={`${comment.username} avatar`}
                  width={32}
                  height={32}
                  unoptimized
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-xs font-bold text-[var(--color-accent)]">
                  {comment.username?.[0] || "U"}
                </span>
              )}
            </div>
            <div>
              {comment.userId ? (
                <button
                  type="button"
                  className="text-sm font-semibold text-white hover:text-[var(--color-accent)] transition-colors"
                  onClick={() => goToUserProfile(comment.username)}
                >
                  {comment.username}
                </button>
              ) : (
                <p className="text-sm font-semibold text-white">{comment.username}</p>
              )}
              <p className="text-xs text-white/40">{formatCommentDate(comment.createdAt)}</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button size="sm" variant="ghost" onClick={() => openReplyEditor(comment.id)}>
              <Reply className="w-4 h-4" /> Reply
            </Button>
            {canManage && !isEditing && (
              <Button
                size="icon-sm"
                variant="ghost"
                onClick={() => startEdit(comment)}
                aria-label="Edit comment"
              >
                <Pencil className="w-4 h-4" />
              </Button>
            )}
            {canManage && (
              <Button
                size="icon-sm"
                variant="ghost"
                onClick={() => handleDelete(comment.id)}
                disabled={deletingId === comment.id}
                aria-label="Delete comment"
              >
                {deletingId === comment.id ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
              </Button>
            )}
            {canAdminDelete && (
              <Button
                size="icon-sm"
                variant="ghost"
                className="text-rose-400 hover:text-rose-300 hover:bg-rose-500/10"
                onClick={() => handleDelete(comment.id)}
                disabled={deletingId === comment.id}
                aria-label="Delete comment (admin)"
                title="Delete as admin"
              >
                {deletingId === comment.id ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
              </Button>
            )}
          </div>
        </div>

        {isEditing ? (
          <div className="mt-2 space-y-2">
            <textarea
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              className="w-full min-h-20 rounded-xl border border-white/10 bg-white/5 text-white placeholder:text-white/30 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[var(--color-accent)]/40"
              maxLength={1000}
              disabled={editSubmitting}
            />
            <div className="flex justify-end gap-2">
              <Button size="sm" variant="outline" onClick={cancelEdit} disabled={editSubmitting}>
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={() => handleEdit(comment.id)}
                disabled={editSubmitting || editText.trim().length === 0}
              >
                {editSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save"}
              </Button>
            </div>
          </div>
        ) : (
          <p className="mt-2 text-sm whitespace-pre-wrap break-words text-white/85">
            {comment.content}
          </p>
        )}

        <div className="mt-2 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-1">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className={`h-7 px-2 text-xs ${userVote === 1 ? "text-emerald-600" : ""}`}
              onClick={() => handleVote(comment.id, 1)}
              disabled={voteLoading}
            >
              {voteLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <ThumbsUp className="w-3.5 h-3.5" />
              )}
            </Button>
            <span className="text-xs font-medium text-muted-foreground min-w-6 text-center">
              {voteScore}
            </span>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className={`h-7 px-2 text-xs ${userVote === -1 ? "text-rose-600" : ""}`}
              onClick={() => handleVote(comment.id, -1)}
              disabled={voteLoading}
            >
              {voteLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <ThumbsDown className="w-3.5 h-3.5" />
              )}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="h-7 px-2 text-xs"
              onClick={() => handleReport(comment.id)}
              disabled={reportLoading}
            >
              {reportLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Flag className="w-3.5 h-3.5" />
              )}{" "}
              Report
            </Button>
          </div>

          {hasReplies && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="h-7 px-2 text-xs"
              onClick={() => toggleThread(comment.id)}
            >
              {threadExpanded
                ? "Hide replies"
                : `Show ${replies.length} repl${replies.length === 1 ? "y" : "ies"}`}
            </Button>
          )}
        </div>

        {replyingToId === comment.id && (
          <div className="mt-3 space-y-2">
            <textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder={`Reply to ${comment.username}...`}
              className="w-full min-h-16 rounded-xl border border-white/10 bg-white/5 text-white placeholder:text-white/30 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[var(--color-accent)]/40"
              maxLength={1000}
              disabled={replySubmitting}
            />
            <div className="flex justify-between items-center">
              <p className="text-xs text-muted-foreground">{replyText.length}/1000</p>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setReplyingToId(null);
                    setReplyText("");
                  }}
                  disabled={replySubmitting}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={() => handleReplySubmit(comment.id)}
                  disabled={replySubmitting || replyText.trim().length === 0}
                >
                  {replySubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Post Reply"}
                </Button>
              </div>
            </div>
          </div>
        )}

        {hasReplies && threadExpanded && (
          <div className="mt-3 pl-4 border-l border-border">
            {replies.map((reply) => renderComment(reply, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="rounded-3xl glass-card border border-white/10 p-6 sm:p-8">
      <h3 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
        <MessageSquare className="w-5 h-5 text-[var(--color-accent)]" />
        Comments
      </h3>

      <div className="mb-6 space-y-3">
        <textarea
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          placeholder={user ? "Share your thoughts..." : "Log in to write a comment"}
          className="w-full min-h-24 rounded-xl border border-white/10 bg-white/5 text-white placeholder:text-white/30 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[var(--color-accent)]/40"
          maxLength={1000}
          disabled={submitting}
        />
        <div className="flex items-center justify-between">
          <p className="text-xs text-white/40">{commentText.length}/1000</p>
          <Button
            size="sm"
            onClick={handleSubmit}
            disabled={submitting || commentText.trim().length === 0}
            className="bg-gradient-to-r from-[var(--color-accent)] to-[var(--color-accent-strong)] text-[var(--color-accent-contrast)] font-bold rounded-full px-5"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Post Comment"}
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="py-6 flex items-center justify-center text-white/60">
          <Loader2 className="w-4 h-4 animate-spin" />
        </div>
      ) : comments.length === 0 ? (
        <p className="text-sm text-white/50 text-center py-6">
          No comments yet. Be the first to comment.
        </p>
      ) : (
        <>
          <div className="space-y-3">{comments.map((comment) => renderComment(comment))}</div>

          {hasNextPage && (
            <div className="mt-4 flex justify-center">
              <Button
                size="sm"
                variant="outline"
                onClick={handleLoadMore}
                disabled={loadingMore}
              >
                {loadingMore ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Loading...
                  </>
                ) : (
                  "Load More"
                )}
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
