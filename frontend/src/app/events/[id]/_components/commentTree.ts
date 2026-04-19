import type { BackendComment } from "@/lib/api";

export const COMMENTS_PAGE_SIZE = 6;
export const DELETED_MESSAGE_TEXT = "deleted message";
const LEGACY_DELETED_COMMENT_TEXT = "deleted comment";

export const isDeletedComment = (
  comment: Pick<BackendComment, "isDeleted" | "content">,
) => {
  const normalized = comment.content.trim().toLowerCase();
  return (
    Boolean(comment.isDeleted) ||
    normalized === LEGACY_DELETED_COMMENT_TEXT ||
    normalized === DELETED_MESSAGE_TEXT
  );
};

export const patchCommentTree = (
  list: BackendComment[],
  commentId: string,
  updater: (comment: BackendComment) => BackendComment,
): BackendComment[] =>
  list.map((c) => {
    if (c.id === commentId) return updater(c);
    if (c.replies?.length) {
      return { ...c, replies: patchCommentTree(c.replies, commentId, updater) };
    }
    return c;
  });

export const addReplyToTree = (
  list: BackendComment[],
  parentId: string,
  reply: BackendComment,
): BackendComment[] =>
  list.map((c) => {
    if (c.id === parentId) {
      return {
        ...c,
        replies: [...(c.replies ?? []), { ...reply, replies: reply.replies ?? [] }],
      };
    }
    if (c.replies?.length) {
      return { ...c, replies: addReplyToTree(c.replies, parentId, reply) };
    }
    return c;
  });

export const findCommentById = (
  list: BackendComment[],
  commentId: string,
): BackendComment | null => {
  for (const c of list) {
    if (c.id === commentId) return c;
    const nested = c.replies?.length ? findCommentById(c.replies, commentId) : null;
    if (nested) return nested;
  }
  return null;
};

export const formatCommentDate = (s: string) =>
  new Date(s).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
