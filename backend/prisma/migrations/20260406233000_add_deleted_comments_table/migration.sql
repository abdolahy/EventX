CREATE TABLE "deleted_comments" (
  "id" TEXT NOT NULL,
  "comment_id" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "deleted_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "deleted_comments_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "deleted_comments_comment_id_key" ON "deleted_comments"("comment_id");
CREATE INDEX "deleted_comments_user_id_idx" ON "deleted_comments"("user_id");
CREATE INDEX "deleted_comments_deleted_at_idx" ON "deleted_comments"("deleted_at");

ALTER TABLE "deleted_comments"
ADD CONSTRAINT "deleted_comments_comment_id_fkey"
FOREIGN KEY ("comment_id") REFERENCES "event_comments"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "deleted_comments"
ADD CONSTRAINT "deleted_comments_user_id_fkey"
FOREIGN KEY ("user_id") REFERENCES "users"("id")
ON DELETE CASCADE ON UPDATE CASCADE;
