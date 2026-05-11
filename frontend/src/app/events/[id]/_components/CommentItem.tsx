"use client";

import { memo } from "react";
import Image from "next/image";
import { iconRegistry } from "@/design-system/icons/iconRegistry";
import type { BackendComment } from "@/lib/api";
import { getImageUrl } from "@/lib/api/profile";
import { Button } from "@/components/ui/button";
import {
  DELETED_MESSAGE_TEXT,
  formatCommentDate,
  isDeletedComment,
} from "./commentTree";

type UserLike = { id: string; role?: string } | null | undefined;

export type CommentItemHandlers = {
  user: UserLike;
  deletingId: string | null;
  editingId: string | null;
  editText: string;
  setEditText: (v: string) => void;
  editSubmitting: boolean;
  startEdit: (c: BackendComment) => void;
  cancelEdit: () => void;
  handleEdit: (id: string) => void;
  handleDelete: (id: string) => void;
  replyingToId: string | null;
  replyText: string;
  setReplyText: (v: string) => void;
  replySubmitting: boolean;
  openReplyEditor: (id: string) => void;
  closeReplyEditor: () => void;
  handleReplySubmit: (parentId: string) => void;
  expandedThreads: Record<string, boolean>;
  toggleThread: (id: string) => void;
  votingIds: Record<string, boolean>;
  handleVote: (id: string, direction: -1 | 1) => void;
  reportingIds: Record<string, boolean>;
  handleReport: (id: string) => void;
  goToUserProfile: (username: string | null) => void;
};

type Props = {
  comment: BackendComment;
  depth?: number;
  h: CommentItemHandlers;
};

function Avatar({ comment, muted }: { comment: BackendComment; muted?: boolean }) {
  const isAdmin = comment.role === "SUPER_ADMIN";
  return (
    <div className={`h-8 w-8 rounded-full flex items-center justify-center overflow-hidden shrink-0 ${
      isAdmin 
        ? "bg-gradient-to-br from-yellow-500/30 to-amber-500/30 ring-2 ring-yellow-400/50" 
        : "bg-gradient-to-br from-[var(--color-accent)]/20 to-[var(--color-accent-strong)]/20"
    }`}>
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
        <span className={`text-xs font-bold ${isAdmin ? "text-yellow-400" : muted ? "text-[var(--color-accent)]" : "text-[var(--color-accent)]"}`}>
          {comment.username?.[0] || "U"}
        </span>
      )}
    </div>
  );
}

function CommentHeader({
  comment,
  muted,
  goToUserProfile,
}: {
  comment: BackendComment;
  muted?: boolean;
  goToUserProfile: (u: string | null) => void;
}) {
  const nameColor = muted ? "text-[var(--color-text-muted)]" : "text-white";
  const isAdmin = comment.role === "SUPER_ADMIN";
  
  // Display full name if available, otherwise fall back to username
  const displayName = comment.firstName && comment.lastName 
    ? `${comment.firstName} ${comment.lastName}`
    : comment.username;
  
  return (
    <div className="flex items-center gap-3">
      <Avatar comment={comment} muted={muted} />
      <div>
        {comment.userId ? (
          <button
            type="button"
            className={`text-sm font-semibold ${isAdmin ? "text-yellow-400" : nameColor} hover:text-[var(--color-accent)] transition-colors flex items-center gap-1.5`}
            onClick={() => goToUserProfile(comment.username)}
          >
            {displayName}
            {isAdmin && (
              <span className="px-1.5 py-0.5 text-[10px] font-bold bg-yellow-500/20 text-yellow-400 rounded border border-yellow-400/30">
                ADMIN
              </span>
            )}
          </button>
        ) : (
          <p className={`text-sm font-semibold ${isAdmin ? "text-yellow-400" : nameColor}`}>
            {displayName}
            {isAdmin && (
              <span className="ml-1.5 px-1.5 py-0.5 text-[10px] font-bold bg-yellow-500/20 text-yellow-400 rounded border border-yellow-400/30">
                ADMIN
              </span>
            )}
          </p>
        )}
        <p className="text-xs text-white/40">{formatCommentDate(comment.createdAt)}</p>
      </div>
    </div>
  );
}

function ThreadToggle({
  count,
  expanded,
  onToggle,
}: {
  count: number;
  expanded: boolean;
  onToggle: () => void;
}) {
  return (
    <Button type="button" size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={onToggle}>
      {expanded ? "Hide replies" : `Show ${count} repl${count === 1 ? "y" : "ies"}`}
    </Button>
  );
}

export const CommentItem = memo(function CommentItem({ comment, depth = 0, h }: Props) {
  const isDeleted = isDeletedComment(comment);
  const isAuthor = Boolean(h.user && comment.userId === h.user.id);
  const isAdmin = h.user?.role === "SUPER_ADMIN";
  const canManage = Boolean(h.user && isAuthor && !isDeleted);
  const canAdminDelete = Boolean(h.user && isAdmin && !isAuthor && !isDeleted);
  const isEditing = h.editingId === comment.id;
  const replies = comment.replies ?? [];
  const hasReplies = replies.length > 0;
  const threadExpanded = Boolean(h.expandedThreads[comment.id]);
  const voteScore = comment.voteScore ?? 0;
  const userVote = comment.userVote ?? 0;
  const voteLoading = Boolean(h.votingIds[comment.id]);
  const reportLoading = Boolean(h.reportingIds[comment.id]);

  if (isDeleted) {
    return (
      <div className={`${depth > 0 ? "mt-3" : ""} border border-[var(--color-border)] bg-white/5 p-4`}>
        <div className="flex items-start justify-between gap-3">
          <CommentHeader comment={comment} muted goToUserProfile={h.goToUserProfile} />
        </div>
        <p className="mt-2 text-sm text-white/40 italic">{DELETED_MESSAGE_TEXT}</p>
        {hasReplies && (
          <>
            <div className="mt-2">
              <ThreadToggle
                count={replies.length}
                expanded={threadExpanded}
                onToggle={() => h.toggleThread(comment.id)}
              />
            </div>
            {threadExpanded && (
              <div className="mt-3 pl-4 border-l border-border">
                {replies.map((r) => (
                  <CommentItem key={r.id} comment={r} depth={depth + 1} h={h} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    );
  }

  const isAdminComment = comment.role === "SUPER_ADMIN";

  return (
    <div
      className={`${depth > 0 ? "mt-3" : ""} p-4`}
      style={{
        border: isAdminComment ? '1px solid rgba(250,204,21,0.3)' : '1px solid #1e2235',
        background: isAdminComment ? 'rgba(250,204,21,0.06)' : '#111420',
        borderRadius: 2,
        boxShadow: isAdminComment ? '0 0 20px rgba(250,204,21,0.08)' : 'none',
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <CommentHeader comment={comment} goToUserProfile={h.goToUserProfile} />
        <div className="flex items-center gap-1">
          <Button size="sm" variant="ghost" onClick={() => h.openReplyEditor(comment.id)}>
            <iconRegistry.reply className="w-4 h-4" /> Reply
          </Button>
          {canManage && !isEditing && (
            <Button
              size="icon-sm"
              variant="ghost"
              onClick={() => h.startEdit(comment)}
              aria-label="Edit comment"
            >
              <iconRegistry.pencil className="w-4 h-4" />
            </Button>
          )}
          {canManage && (
            <Button
              size="icon-sm"
              variant="ghost"
              onClick={() => h.handleDelete(comment.id)}
              disabled={h.deletingId === comment.id}
              aria-label="Delete comment"
            >
              {h.deletingId === comment.id ? (
                <iconRegistry.loader className="w-4 h-4 animate-spin" />
              ) : (
                <iconRegistry.trash className="w-4 h-4" />
              )}
            </Button>
          )}
          {canAdminDelete && (
            <Button
              size="icon-sm"
              variant="ghost"
              className="text-rose-400 hover:text-rose-300 hover:bg-rose-500/10"
              onClick={() => h.handleDelete(comment.id)}
              disabled={h.deletingId === comment.id}
              aria-label="Delete comment (admin)"
              title="Delete as admin"
            >
              {h.deletingId === comment.id ? (
                <iconRegistry.loader className="w-4 h-4 animate-spin" />
              ) : (
                <iconRegistry.trash className="w-4 h-4" />
              )}
            </Button>
          )}
        </div>
      </div>

      {isEditing ? (
        <div className="mt-2 space-y-2">
          <textarea
            value={h.editText}
            onChange={(e) => h.setEditText(e.target.value)}
            className="w-full min-h-20 px-3 py-2 text-sm outline-none text-white"
            style={{
              border: isAdminComment ? '1px solid rgba(250,204,21,0.3)' : '1px solid #1e2235',
              background: '#0d0f1a',
              borderRadius: 2,
            }}
            maxLength={1000}
            disabled={h.editSubmitting}
          />
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={h.cancelEdit} disabled={h.editSubmitting}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={() => h.handleEdit(comment.id)}
              disabled={h.editSubmitting || h.editText.trim().length === 0}
            >
              {h.editSubmitting ? <iconRegistry.loader className="w-4 h-4 animate-spin" /> : "Save"}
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
            onClick={() => h.handleVote(comment.id, 1)}
            disabled={voteLoading}
          >
            {voteLoading ? <iconRegistry.loader className="w-3.5 h-3.5 animate-spin" /> : <iconRegistry.thumbsUp className="w-3.5 h-3.5" />}
          </Button>
          <span className="text-xs font-medium text-muted-foreground min-w-6 text-center">
            {voteScore}
          </span>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className={`h-7 px-2 text-xs ${userVote === -1 ? "text-rose-600" : ""}`}
            onClick={() => h.handleVote(comment.id, -1)}
            disabled={voteLoading}
          >
            {voteLoading ? <iconRegistry.loader className="w-3.5 h-3.5 animate-spin" /> : <iconRegistry.thumbsDown className="w-3.5 h-3.5" />}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-7 px-2 text-xs"
            onClick={() => h.handleReport(comment.id)}
            disabled={reportLoading}
          >
            {reportLoading ? <iconRegistry.loader className="w-3.5 h-3.5 animate-spin" /> : <iconRegistry.flag className="w-3.5 h-3.5" />}{" "}
            Report
          </Button>
        </div>

        {hasReplies && (
          <ThreadToggle
            count={replies.length}
            expanded={threadExpanded}
            onToggle={() => h.toggleThread(comment.id)}
          />
        )}
      </div>

      {h.replyingToId === comment.id && (
        <div className="mt-3 space-y-2">
          <textarea
            value={h.replyText}
            onChange={(e) => h.setReplyText(e.target.value)}
            placeholder={`Reply to ${comment.username}...`}
            className="w-full min-h-16 border border-[var(--color-border)] bg-white/5 text-white placeholder:text-white/30 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[var(--color-accent)]/40"
            maxLength={1000}
            disabled={h.replySubmitting}
          />
          <div className="flex justify-between items-center">
            <p className="text-xs text-muted-foreground">{h.replyText.length}/1000</p>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={h.closeReplyEditor} disabled={h.replySubmitting}>
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={() => h.handleReplySubmit(comment.id)}
                disabled={h.replySubmitting || h.replyText.trim().length === 0}
              >
                {h.replySubmitting ? <iconRegistry.loader className="w-4 h-4 animate-spin" /> : "Post Reply"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {hasReplies && threadExpanded && (
        <div className="mt-3 pl-4 border-l border-border">
          {replies.map((r) => (
            <CommentItem key={r.id} comment={r} depth={depth + 1} h={h} />
          ))}
        </div>
      )}
    </div>
  );
});