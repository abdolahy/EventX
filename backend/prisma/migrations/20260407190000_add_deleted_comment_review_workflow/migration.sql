CREATE TYPE "DeletedCommentReviewStatus" AS ENUM (
  'FINALIZED',
  'PENDING',
  'APPROVED',
  'REVERTED',
  'AUTO_APPROVED'
);

ALTER TABLE "deleted_comments"
ADD COLUMN "original_content" TEXT,
ADD COLUMN "moderation_reason" TEXT,
ADD COLUMN "moderation_action" TEXT,
ADD COLUMN "review_status" "DeletedCommentReviewStatus" NOT NULL DEFAULT 'FINALIZED',
ADD COLUMN "review_deadline_at" TIMESTAMP(3),
ADD COLUMN "reviewed_by" TEXT,
ADD COLUMN "reviewed_at" TIMESTAMP(3),
ADD COLUMN "penalty_applied_at" TIMESTAMP(3);

CREATE INDEX "deleted_comments_review_status_idx" ON "deleted_comments"("review_status");
CREATE INDEX "deleted_comments_review_deadline_at_idx" ON "deleted_comments"("review_deadline_at");
