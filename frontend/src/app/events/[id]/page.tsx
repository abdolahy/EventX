"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  eventsApi,
  bookingsApi,
  commentsApi,
  reportsApi,
  type BackendBooking,
  type BackendComment,
} from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  CalendarDays,
  MapPin,
  Users,
  ArrowLeft,
  Lock,
  Globe,
  UserPlus,
  Check,
  Loader2,
  Clock,
  Trash2,
  MessageSquare,
  Reply,
  Pencil,
  ThumbsUp,
  ThumbsDown,
  Flag,
} from "lucide-react";
import { Navbar, Footer } from "@/components/landing";
import { motion } from "framer-motion";

interface EventDetail {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  location: string | null;
  event_date: string;
  end_date: string | null;
  event_type: string;
  max_attendees: number | null;
  tags: string[] | null;
  is_private: boolean;
  organizer_id: string | null;
  organizer_name: string | null;
  status: string;
}

export default function EventDetailsPage() {
  const params = useParams();
  const id = params.id as string;
  const { user } = useAuth();
  const router = useRouter();
  const [event, setEvent] = useState<EventDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [rsvpStatus, setRsvpStatus] = useState<string | null>(null);
  const [rsvpCount, setRsvpCount] = useState(0);
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [publishLoading, setPublishLoading] = useState(false);
  const [comments, setComments] = useState<BackendComment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentsPage, setCommentsPage] = useState(1);
  const [commentsHasNextPage, setCommentsHasNextPage] = useState(false);
  const [commentsLoadingMore, setCommentsLoadingMore] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [deletingCommentId, setDeletingCommentId] = useState<string | null>(null);
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [replySubmitting, setReplySubmitting] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [expandedThreads, setExpandedThreads] = useState<Record<string, boolean>>(
    {}
  );
  const [votingCommentIds, setVotingCommentIds] = useState<Record<string, boolean>>(
    {}
  );
  const [reportingCommentIds, setReportingCommentIds] = useState<
    Record<string, boolean>
  >({});

  const COMMENTS_PAGE_SIZE = 6;

  useEffect(() => {
    let cancelled = false;

    const loadEvent = async () => {
      try {
        setCommentsLoading(true);

        const data = await eventsApi.get(id);
        if (!data || cancelled) return;

        setEvent({
          id: data.id,
          title: data.title,
          description: data.description,
          imageUrl: data.imageUrl || null,
          location: data.location,
          event_date: data.startTime,
          end_date: data.endTime,
          event_type: data.type,
          max_attendees: data.capacity,
          tags: data.tags?.map((t) => t.tag) || null,
          is_private: data.type === "PRIVATE",
          organizer_id: data.organizer?.id ?? null,
          organizer_name: data.organizer ? `${data.organizer.firstName} ${data.organizer.lastName}` : null,
          status: data.status,
        });

        const bookedCount =
          data.capacity !== null && data.remainingCapacity !== null
            ? Math.max(data.capacity - data.remainingCapacity, 0)
            : 0;
        setRsvpCount(bookedCount);

        if (user) {
          try {
            const bookings = await bookingsApi.listByEvent(id);
            const myBooking = bookings.find((b: BackendBooking) => b.userId === user.id && b.status !== "CANCELLED");
            if (myBooking && !cancelled) {
              setRsvpStatus("approved");
              setBookingId(myBooking.id);
            }
          } catch {
            if (!cancelled) {
              setRsvpStatus(null);
              setBookingId(null);
            }
          }
        }

        try {
          const commentsResponse = await commentsApi.listByEvent(
            id,
            1,
            COMMENTS_PAGE_SIZE,
            user?.id
          );
          if (!cancelled) {
            setComments(commentsResponse.data);
            setCommentsPage(commentsResponse.meta.page);
            setCommentsHasNextPage(commentsResponse.meta.hasNextPage);
            setExpandedThreads({});
          }
        } catch {
          if (!cancelled) {
            setComments([]);
            setCommentsPage(1);
            setCommentsHasNextPage(false);
            setExpandedThreads({});
          }
        } finally {
          if (!cancelled) {
            setCommentsLoading(false);
          }
        }
      } catch {
        if (!cancelled) {
          setEvent(null);
          setComments([]);
          setCommentsPage(1);
          setCommentsHasNextPage(false);
          setExpandedThreads({});
          setCommentsLoading(false);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    if (id) {
      void loadEvent();
    }

    return () => {
      cancelled = true;
    };
  }, [id, user]);

  const handleBook = async () => {
    if (!user) { router.push("/login"); return; }
    setActionLoading(true);
    try {
      const booking = await bookingsApi.book(id, user.id);
      toast.success("You're booked!");
      setRsvpStatus("approved");
      setBookingId(booking.id);
      setRsvpCount((c) => c + 1);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Booking failed");
    }
    setActionLoading(false);
  };

  const handlePublish = async () => {
    if (!event) return;
    setPublishLoading(true);
    try {
      await eventsApi.publish(event.id);
      setEvent((prev) => prev ? { ...prev, status: "PUBLISHED" } : prev);
      toast.success("Event published! It's now visible in the discovery page.");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to publish event");
    }
    setPublishLoading(false);
  };

  const handleCancel = async () => {
    if (!bookingId) return;
    setActionLoading(true);
    try {
      await bookingsApi.cancel(bookingId);
      toast.success("Booking cancelled");
      setRsvpStatus(null);
      setBookingId(null);
      if (rsvpStatus === "approved") setRsvpCount((c) => Math.max(c - 1, 0));
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Cancel failed");
    }
    setActionLoading(false);
  };

  const patchCommentTree = (
    list: BackendComment[],
    commentId: string,
    updater: (comment: BackendComment) => BackendComment
  ): BackendComment[] => {
    return list.map((comment): BackendComment => {
      if (comment.id === commentId) {
        return updater(comment);
      }

      if (comment.replies?.length) {
        return {
          ...comment,
          replies: patchCommentTree(comment.replies, commentId, updater),
        };
      }

      return comment;
    });
  };

  const addReplyToTree = (
    list: BackendComment[],
    parentId: string,
    reply: BackendComment
  ): BackendComment[] => {
    return list.map((comment): BackendComment => {
      if (comment.id === parentId) {
        return {
          ...comment,
          replies: [...(comment.replies ?? []), { ...reply, replies: reply.replies ?? [] }],
        };
      }

      if (comment.replies?.length) {
        return {
          ...comment,
          replies: addReplyToTree(comment.replies, parentId, reply),
        };
      }

      return comment;
    });
  };

  const handleCommentSubmit = async () => {
    const content = commentText.trim();
    if (!content) {
      toast.error("Comment cannot be empty");
      return;
    }

    if (!user) {
      toast.error("Please log in to comment");
      router.push("/login");
      return;
    }

    setCommentSubmitting(true);
    try {
      const created = await commentsApi.create({
        eventId: id,
        userId: user.id,
        content,
      });

      setComments((prev) => [{ ...created, replies: [] }, ...prev]);
      setCommentText("");
      if (created.isDeleted || created.content === "Delete comment") {
        toast.info(
          created.moderationReason
            ? `Comment removed by moderation: ${created.moderationReason}`
            : "Comment removed by moderation"
        );
      } else {
        toast.success("Comment posted");
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to post comment");
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleReplySubmit = async (parentId: string) => {
    const content = replyText.trim();
    if (!content) {
      toast.error("Reply cannot be empty");
      return;
    }

    if (!user) {
      toast.error("Please log in to reply");
      router.push("/login");
      return;
    }

    setReplySubmitting(true);
    try {
      const created = await commentsApi.create({
        eventId: id,
        userId: user.id,
        content,
        parentId,
      });

      setComments((prev) => addReplyToTree(prev, parentId, created));
      setExpandedThreads((prev) => ({ ...prev, [parentId]: true }));
      setReplyText("");
      setReplyingToId(null);
      if (created.isDeleted || created.content === "Delete comment") {
        toast.info(
          created.moderationReason
            ? `Reply removed by moderation: ${created.moderationReason}`
            : "Reply removed by moderation"
        );
      } else {
        toast.success("Reply posted");
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to post reply");
    } finally {
      setReplySubmitting(false);
    }
  };

  const startEdit = (comment: BackendComment) => {
    setEditingCommentId(comment.id);
    setEditText(comment.content);
  };

  const cancelEdit = () => {
    setEditingCommentId(null);
    setEditText("");
  };

  const handleCommentEdit = async (commentId: string) => {
    const content = editText.trim();
    if (!content) {
      toast.error("Comment cannot be empty");
      return;
    }

    if (!user) {
      toast.error("Please log in to edit comments");
      return;
    }

    setEditSubmitting(true);
    try {
      const updated = await commentsApi.update(commentId, {
        userId: user.id,
        content,
      });

      setComments((prev) =>
        patchCommentTree(prev, commentId, (comment) => ({
          ...comment,
          content: updated.content,
          updatedAt: updated.updatedAt,
        }))
      );
      cancelEdit();
      toast.success("Comment updated");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to edit comment");
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleCommentDelete = async (commentId: string) => {
    if (!user) return;

    setDeletingCommentId(commentId);
    try {
      await commentsApi.remove(commentId, user.id);
      setComments((prev) =>
        patchCommentTree(prev, commentId, (comment) => ({
          ...comment,
          isDeleted: true,
          content: "Delete comment",
        }))
      );
      if (editingCommentId === commentId) {
        cancelEdit();
      }
      if (replyingToId === commentId) {
        setReplyingToId(null);
        setReplyText("");
      }
      toast.success("Comment deleted");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to delete comment");
    } finally {
      setDeletingCommentId(null);
    }
  };

  const handleLoadMoreComments = async () => {
    if (commentsLoadingMore || !commentsHasNextPage) {
      return;
    }

    setCommentsLoadingMore(true);
    try {
      const nextPage = commentsPage + 1;
      const response = await commentsApi.listByEvent(
        id,
        nextPage,
        COMMENTS_PAGE_SIZE,
        user?.id,
      );
      setComments((prev) => [...prev, ...response.data]);
      setCommentsPage(response.meta.page);
      setCommentsHasNextPage(response.meta.hasNextPage);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to load more comments");
    } finally {
      setCommentsLoadingMore(false);
    }
  };

  const findCommentById = (
    list: BackendComment[],
    commentId: string
  ): BackendComment | null => {
    for (const comment of list) {
      if (comment.id === commentId) {
        return comment;
      }

      const nested = comment.replies?.length
        ? findCommentById(comment.replies, commentId)
        : null;
      if (nested) {
        return nested;
      }
    }

    return null;
  };

  const handleCommentVote = async (commentId: string, direction: -1 | 1) => {
    if (!user) {
      toast.error("Please log in to vote");
      router.push("/login");
      return;
    }

    const target = findCommentById(comments, commentId);
    const currentVote = target?.userVote ?? 0;
    const nextVote = currentVote === direction ? 0 : direction;

    setVotingCommentIds((prev) => ({ ...prev, [commentId]: true }));
    try {
      const result = await commentsApi.vote(commentId, {
        userId: user.id,
        value: nextVote as -1 | 0 | 1,
      });

      setComments((prev) =>
        patchCommentTree(prev, commentId, (comment) => ({
          ...comment,
          voteScore: result.voteScore,
          userVote: result.userVote,
        }))
      );
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to vote on comment");
    } finally {
      setVotingCommentIds((prev) => ({ ...prev, [commentId]: false }));
    }
  };

  const handleCommentReport = async (commentId: string) => {
    if (!user) {
      toast.error("Please log in to report comments");
      router.push("/login");
      return;
    }

    const reason = window.prompt("Why are you reporting this comment?");
    if (!reason || !reason.trim()) {
      return;
    }

    setReportingCommentIds((prev) => ({ ...prev, [commentId]: true }));
    try {
      const report = await reportsApi.reportComment(commentId, {
        reporterUserId: user.id,
        reason: reason.trim(),
      });

      if (report.alreadyReported) {
        toast.info("You already reported this comment");
      } else {
        toast.success("Comment reported");
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to report comment");
    } finally {
      setReportingCommentIds((prev) => ({ ...prev, [commentId]: false }));
    }
  };

  const formatDate = (s: string) =>
    new Date(s).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  const formatTime = (s: string) =>
    new Date(s).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const formatCommentDate = (s: string) =>
    new Date(s).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });

  const goToUserProfile = (userId: string | null) => {
    if (!userId) return;
    router.push(`/users/${userId}`);
  };

  const toggleThread = (commentId: string) => {
    setExpandedThreads((prev) => ({
      ...prev,
      [commentId]: !prev[commentId],
    }));
  };

  const openReplyEditor = (commentId: string) => {
    setReplyingToId((prev) => (prev === commentId ? null : commentId));
    setReplyText("");
    setExpandedThreads((prev) => ({ ...prev, [commentId]: true }));
  };

  const renderComment = (comment: BackendComment, depth = 0) => {
    const isDeleted = Boolean(comment.isDeleted) || comment.content === "Delete comment";
    const canManage = Boolean(user && comment.userId === user.id && !isDeleted);
    const isEditing = editingCommentId === comment.id;
    const replies = comment.replies ?? [];
    const hasReplies = replies.length > 0;
    const threadExpanded = Boolean(expandedThreads[comment.id]);
    const voteScore = comment.voteScore ?? 0;
    const userVote = comment.userVote ?? 0;
    const voteLoading = Boolean(votingCommentIds[comment.id]);
    const reportLoading = Boolean(reportingCommentIds[comment.id]);

    return (
      <div
        key={comment.id}
        className={`${depth > 0 ? "mt-3" : ""} rounded-xl border border-white/10 bg-white/5 p-4`}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            {comment.userId ? (
              <button
                type="button"
                className="text-sm font-semibold text-white hover:text-[#FFD700] transition-colors"
                onClick={() => goToUserProfile(comment.userId)}
              >
                {comment.username}
              </button>
            ) : (
              <p className="text-sm font-semibold text-white">{comment.username}</p>
            )}
            <p className="text-xs text-white/40">
              {formatCommentDate(comment.createdAt)}
            </p>
          </div>
          <div className="flex items-center gap-1">
            {!isDeleted && (
              <Button size="sm" variant="ghost" onClick={() => openReplyEditor(comment.id)}>
                <Reply className="w-4 h-4" /> Reply
              </Button>
            )}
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
                onClick={() => handleCommentDelete(comment.id)}
                disabled={deletingCommentId === comment.id}
                aria-label="Delete comment"
              >
                {deletingCommentId === comment.id ? (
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
              className="w-full min-h-20 rounded-xl border border-white/10 bg-white/5 text-white placeholder:text-white/30 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#FFD700]/40"
              maxLength={1000}
              disabled={editSubmitting}
            />
            <div className="flex justify-end gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={cancelEdit}
                disabled={editSubmitting}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={() => handleCommentEdit(comment.id)}
                disabled={editSubmitting || editText.trim().length === 0}
              >
                {editSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save"}
              </Button>
            </div>
          </div>
        ) : (
          <p
            className={`mt-2 text-sm whitespace-pre-wrap break-words ${
              isDeleted ? "text-white/40 italic" : "text-white/85"
            }`}
          >
            {comment.content}
          </p>
        )}

        <div className="mt-2 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-1">
            {!isDeleted && (
              <>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className={`h-7 px-2 text-xs ${userVote === 1 ? "text-emerald-600" : ""}`}
                  onClick={() => handleCommentVote(comment.id, 1)}
                  disabled={voteLoading}
                >
                  {voteLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ThumbsUp className="w-3.5 h-3.5" />} 
                </Button>
                <span className="text-xs font-medium text-muted-foreground min-w-6 text-center">
                  {voteScore}
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className={`h-7 px-2 text-xs ${userVote === -1 ? "text-rose-600" : ""}`}
                  onClick={() => handleCommentVote(comment.id, -1)}
                  disabled={voteLoading}
                >
                  {voteLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ThumbsDown className="w-3.5 h-3.5" />}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-7 px-2 text-xs"
                  onClick={() => handleCommentReport(comment.id)}
                  disabled={reportLoading}
                >
                  {reportLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Flag className="w-3.5 h-3.5" />} Report
                </Button>
              </>
            )}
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

        {!isDeleted && replyingToId === comment.id && (
          <div className="mt-3 space-y-2">
            <textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder={`Reply to ${comment.username}...`}
              className="w-full min-h-16 rounded-xl border border-white/10 bg-white/5 text-white placeholder:text-white/30 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#FFD700]/40"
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
                  {replySubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    "Post Reply"
                  )}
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

  const getEventColor = (type: string) => {
    const colors: Record<string, string> = {
      PUBLIC: "hsl(160 45% 92%)",
      PRIVATE: "hsl(12 65% 92%)",
      general: "hsl(0 0% 93%)",
    };
    return colors[type] || colors.general;
  };

  const getEventEmoji = (type: string) => {
    const emojis: Record<string, string> = {
      PUBLIC: "🌐",
      PRIVATE: "🔒",
      general: "📅",
    };
    return emojis[type] || emojis.general;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0F1C]">
        <Navbar />
        <div className="pt-24 flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-6 h-6 animate-spin text-[#FFD700]" />
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-[#0A0F1C]">
        <Navbar />
        <div className="pt-24 text-center">
          <p className="text-white/60 text-sm">Event not found</p>
          <Button variant="outline" className="mt-4 border-white/20 text-white hover:bg-white/10" onClick={() => router.push("/events")}>
            ← Back to events
          </Button>
        </div>
      </div>
    );
  }

  const isFull = event.max_attendees ? rsvpCount >= event.max_attendees : false;
  const spotsLeft = event.max_attendees ? event.max_attendees - rsvpCount : null;
  const hasHeroImage = Boolean(event.imageUrl);

  return (
    <div className="min-h-screen bg-[#0A0F1C] flex flex-col relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A0F1C] via-[#0d1220] to-[#1a0f2e] pointer-events-none" />
      <div className="absolute top-1/4 -left-32 w-[500px] h-[500px] bg-[#FFD700]/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-[500px] h-[500px] bg-[#FF6B35]/10 rounded-full blur-[120px] pointer-events-none" />
      <Navbar />
      <main className="flex-1 pt-24 pb-16 relative z-10">
        <div className="container mx-auto px-4 max-w-3xl">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
            <button
              onClick={() => router.push("/events")}
              className="flex items-center gap-1.5 text-sm text-white/60 hover:text-[#FFD700] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Back to events
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <div
              className="relative mb-6 overflow-hidden rounded-3xl border border-white/10 glass-card"
              style={
                hasHeroImage
                  ? {
                      backgroundImage: `linear-gradient(135deg, rgba(10, 15, 28, 0.85), rgba(10, 15, 28, 0.55)), url("${event.imageUrl}")`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                    }
                  : undefined
              }
            >
              <div className="p-8 sm:p-12 min-h-[260px] flex flex-col justify-end">
                <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mb-5 bg-gradient-to-br from-[#FFD700]/30 to-[#FF6B35]/30 border border-white/20 text-white backdrop-blur-sm">
                  {getEventEmoji(event.event_type)}
                </div>

                <h1 className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.1] mb-3 text-white">
                  {event.title}
                </h1>

                <p className="text-sm text-white/80">
                  Hosted by{" "}
                  {event.organizer_id ? (
                    <button
                      type="button"
                      className="font-semibold text-[#FFD700] hover:text-[#FF6B35] transition-colors"
                      onClick={() => goToUserProfile(event.organizer_id)}
                    >
                      {event.organizer_name || "Unknown"}
                    </button>
                  ) : (
                    <span className="font-semibold text-white">
                      {event.organizer_name || "Unknown"}
                    </span>
                  )}
                </p>

                {user && event.organizer_id === user.id && event.status === "DRAFT" && (
                  <div className="mt-4 flex items-center gap-3">
                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-yellow-500/10 border border-yellow-500/30 text-yellow-400">
                      DRAFT — not visible to others
                    </span>
                    <Button
                      onClick={handlePublish}
                      disabled={publishLoading}
                      className="bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C] font-bold rounded-full px-6"
                    >
                      {publishLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Publish Event"}
                    </Button>
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-3xl glass-card border border-white/10 p-6 sm:p-8 mb-6">
              <div className="grid sm:grid-cols-2 gap-5">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#FFD700]/10 border border-[#FFD700]/20 flex items-center justify-center shrink-0">
                    <CalendarDays className="w-5 h-5 text-[#FFD700]" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{formatDate(event.event_date)}</p>
                    <p className="text-xs text-white/60">
                      {formatTime(event.event_date)}
                      {event.end_date ? ` – ${formatTime(event.end_date)}` : ""}
                    </p>
                  </div>
                </div>
                {event.location && (
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#FF6B35]/10 border border-[#FF6B35]/20 flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5 text-[#FF6B35]" />
                    </div>
                    <p className="text-sm font-semibold text-white mt-1.5">{event.location}</p>
                  </div>
                )}
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#FFD700]/10 border border-[#FFD700]/20 flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5 text-[#FFD700]" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {rsvpCount} attending
                      {event.max_attendees && <span className="text-white/50 font-normal"> / {event.max_attendees}</span>}
                    </p>
                    {spotsLeft !== null && (
                      <p className={`text-xs ${isFull ? "text-red-400" : "text-white/60"}`}>
                        {isFull ? "Event is full" : `${spotsLeft} spot${spotsLeft !== 1 ? "s" : ""} left`}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#FF6B35]/10 border border-[#FF6B35]/20 flex items-center justify-center shrink-0">
                    {event.is_private ? <Lock className="w-5 h-5 text-[#FF6B35]" /> : <Globe className="w-5 h-5 text-[#FF6B35]" />}
                  </div>
                  <p className="text-sm font-semibold text-white mt-1.5">
                    {event.is_private ? "Private event" : "Public event"}
                  </p>
                </div>
              </div>
            </div>

            {spotsLeft !== null && (
              <div className="mb-8">
                <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden border border-white/10">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      isFull ? "bg-red-500" : "bg-gradient-to-r from-[#FFD700] to-[#FF6B35]"
                    }`}
                    style={{
                      width: `${Math.min((rsvpCount / event.max_attendees!) * 100, 100)}%`,
                    }}
                  />
                </div>
              </div>
            )}

            {event.description && (
              <div className="mb-8 rounded-3xl glass-card border border-white/10 p-6 sm:p-8">
                <h3 className="text-lg font-bold text-white mb-3">About this event</h3>
                <p className="text-sm text-white/70 leading-relaxed whitespace-pre-wrap">{event.description}</p>
              </div>
            )}

            {event.tags && event.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-8">
                {event.tags.map((tag) => (
                  <span key={tag} className="text-xs font-semibold px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-white/80">
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            <div className="rounded-3xl glass-card border border-white/10 p-6 sm:p-8 mb-10">
              {rsvpStatus === "approved" ? (
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <span className="flex items-center gap-2 text-sm font-semibold text-emerald-400">
                    <Check className="w-5 h-5" /> You&apos;re booked
                  </span>
                  <Button variant="outline" onClick={handleCancel} disabled={actionLoading} className="border-white/20 text-white hover:bg-white/10 rounded-full">
                    {actionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Withdraw"}
                  </Button>
                </div>
              ) : (
                <Button
                  size="lg"
                  onClick={handleBook}
                  disabled={actionLoading || isFull}
                  className="w-full bg-gradient-to-r from-[#FFD700] to-[#FF6B35] hover:opacity-90 text-[#0A0F1C] font-bold rounded-full py-6 text-lg"
                >
                  {actionLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : isFull ? "Event Full" : (
                    <><UserPlus className="w-5 h-5 mr-2" /> Book Now</>
                  )}
                </Button>
              )}
            </div>

            <div className="rounded-3xl glass-card border border-white/10 p-6 sm:p-8">
              <h3 className="text-lg font-bold text-white mb-5 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-[#FFD700]" />
                Comments
              </h3>

              <div className="mb-6 space-y-3">
                <textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder={user ? "Share your thoughts..." : "Log in to write a comment"}
                  className="w-full min-h-24 rounded-xl border border-white/10 bg-white/5 text-white placeholder:text-white/30 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-[#FFD700]/40"
                  maxLength={1000}
                  disabled={commentSubmitting}
                />
                <div className="flex items-center justify-between">
                  <p className="text-xs text-white/40">{commentText.length}/1000</p>
                  <Button
                    size="sm"
                    onClick={handleCommentSubmit}
                    disabled={commentSubmitting || commentText.trim().length === 0}
                    className="bg-gradient-to-r from-[#FFD700] to-[#FF6B35] text-[#0A0F1C] font-bold rounded-full px-5"
                  >
                    {commentSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Post Comment"}
                  </Button>
                </div>
              </div>

              {commentsLoading ? (
                <div className="py-6 flex items-center justify-center text-white/60">
                  <Loader2 className="w-4 h-4 animate-spin" />
                </div>
              ) : comments.length === 0 ? (
                <p className="text-sm text-white/50 text-center py-6">No comments yet. Be the first to comment.</p>
              ) : (
                <>
                  <div className="space-y-3">{comments.map((comment) => renderComment(comment))}</div>

                  {commentsHasNextPage && (
                    <div className="mt-4 flex justify-center">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={handleLoadMoreComments}
                        disabled={commentsLoadingMore}
                      >
                        {commentsLoadingMore ? (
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
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
