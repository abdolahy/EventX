"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useProgressRouter } from "@/hooks/useProgressRouter";
import { toast } from "sonner";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import { commentsApi, reportsApi, type BackendComment } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import {
  COMMENTS_PAGE_SIZE,
  DELETED_MESSAGE_TEXT,
  addReplyToTree,
  findCommentById,
  isDeletedComment,
  patchCommentTree,
} from "./commentTree";
import { CommentItem, type CommentItemHandlers } from "./CommentItem";
import { CommentComposer } from "./CommentComposer";

import dynamic from "next/dynamic";

const LoginModal = dynamic(() => import("@/components/auth/LoginModal").then((m) => m.LoginModal), { ssr: false });
const SignupModal = dynamic(() => import("@/components/auth/SignupModal").then((m) => m.SignupModal), { ssr: false });
type Props = { eventId: string };

export function CommentsSection({ eventId }: Props) {
  const { user } = useAuth();
  const router = useProgressRouter();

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
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [signupModalOpen, setSignupModalOpen] = useState(false);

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

  const requireLogin = useCallback(() => {
    setLoginModalOpen(true);
  }, []);

  const goToUserProfile = useCallback((username: string | null) => {
    if (username) router.push(`/public/${username}`);
  }, [router]);

  const handleSubmit = async () => {
    const content = commentText.trim();
    if (!content) return toast.error("Comment cannot be empty");
    if (!user) return requireLogin();

    setSubmitting(true);
    try {
      const created = await commentsApi.create({ eventId, content });
      setCommentText("");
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
    if (!user) return requireLogin();

    setReplySubmitting(true);
    try {
      const created = await commentsApi.create({ eventId, content, parentId });
      setReplyText("");
      setReplyingToId(null);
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

  const startEdit = useCallback((comment: BackendComment) => {
    setEditingId(comment.id);
    setEditText(comment.content);
  }, []);

  const cancelEdit = useCallback(() => {
    setEditingId(null);
    setEditText("");
  }, []);

  const handleEdit = async (commentId: string) => {
    const content = editText.trim();
    if (!content) return toast.error("Comment cannot be empty");
    if (!user) return toast.error("Please log in to edit comments");

    setEditSubmitting(true);
    try {
      const updated = await commentsApi.update(commentId, { content });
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
      await commentsApi.remove(commentId);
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
    if (!user) return requireLogin();

    const target = findCommentById(comments, commentId);
    const currentVote = target?.userVote ?? 0;
    const nextVote = currentVote === direction ? 0 : direction;

    setVotingIds((prev) => ({ ...prev, [commentId]: true }));
    try {
      const result = await commentsApi.vote(commentId, {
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
    if (!user) return requireLogin();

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

  const toggleThread = useCallback((commentId: string) =>
    setExpandedThreads((prev) => ({ ...prev, [commentId]: !prev[commentId] })), []);

  const openReplyEditor = useCallback((commentId: string) => {
    setReplyingToId((prev) => (prev === commentId ? null : commentId));
    setReplyText("");
    setExpandedThreads((prev) => ({ ...prev, [commentId]: true }));
  }, []);

  const closeReplyEditor = useCallback(() => {
    setReplyingToId(null);
    setReplyText("");
  }, []);

  const handlers: CommentItemHandlers = useMemo(() => ({
    user,
    deletingId,
    editingId,
    editText,
    setEditText,
    editSubmitting,
    startEdit,
    cancelEdit,
    handleEdit,
    handleDelete,
    replyingToId,
    replyText,
    setReplyText,
    replySubmitting,
    openReplyEditor,
    closeReplyEditor,
    handleReplySubmit,
    expandedThreads,
    toggleThread,
    votingIds,
    handleVote,
    reportingIds,
    handleReport,
    goToUserProfile,
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [user, deletingId, editingId, editText, editSubmitting, startEdit, cancelEdit, handleEdit, handleDelete, replyingToId, replyText, replySubmitting, openReplyEditor, closeReplyEditor, handleReplySubmit, expandedThreads, toggleThread, votingIds, handleVote, reportingIds, handleReport, goToUserProfile]);

  return (
    <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8">
      <h3 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
        <iconRegistry.message className="w-5 h-5 text-[var(--color-accent)]" />
        Comments
      </h3>

      <CommentComposer
        value={commentText}
        onChange={setCommentText}
        onSubmit={handleSubmit}
        submitting={submitting}
        hasUser={Boolean(user)}
        onLoginClick={() => setLoginModalOpen(true)}
      />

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

      {loading ? (
        <div className="py-6 flex items-center justify-center text-white/60">
          <iconRegistry.loader className="w-4 h-4 animate-spin" />
        </div>
      ) : comments.length === 0 ? (
        <p className="text-sm text-white/50 text-center py-6">
          No comments yet. Be the first to comment.
        </p>
      ) : (
        <>
          <div className="space-y-3">
            {comments.map((c) => (
              <CommentItem key={c.id} comment={c} h={handlers} />
            ))}
          </div>

          {hasNextPage && (
            <div className="mt-4 flex justify-center">
              <Button size="sm" variant="outline" onClick={handleLoadMore} disabled={loadingMore}>
                {loadingMore ? (
                  <>
                    <iconRegistry.loader className="w-4 h-4 animate-spin" />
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
