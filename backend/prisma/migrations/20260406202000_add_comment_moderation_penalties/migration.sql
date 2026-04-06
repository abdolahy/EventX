ALTER TABLE "users"
ADD COLUMN "moderation_score" INTEGER NOT NULL DEFAULT 100,
ADD COLUMN "moderation_offense_count" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "comment_timeout_until" TIMESTAMP(3),
ADD COLUMN "comment_ban_until" TIMESTAMP(3);

CREATE INDEX "users_comment_timeout_until_idx" ON "users"("comment_timeout_until");
CREATE INDEX "users_comment_ban_until_idx" ON "users"("comment_ban_until");
