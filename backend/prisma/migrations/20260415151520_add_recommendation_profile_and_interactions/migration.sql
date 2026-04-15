-- CreateEnum
CREATE TYPE "RecommendationActionType" AS ENUM ('VIEW', 'LIKE', 'DISLIKE', 'SAVE', 'DISMISS', 'ATTEND');

-- CreateTable
CREATE TABLE "organization_messages" (
    "id" TEXT NOT NULL,
    "organization_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "is_moderated" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "organization_messages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_recommendation_profiles" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "country_code" TEXT,
    "city" TEXT,
    "preferred_segments" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "preferred_genres" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "disliked_genres" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "price_min" INTEGER,
    "price_max" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_recommendation_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_event_interactions" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "is_liked" BOOLEAN NOT NULL DEFAULT false,
    "is_disliked" BOOLEAN NOT NULL DEFAULT false,
    "is_saved" BOOLEAN NOT NULL DEFAULT false,
    "is_dismissed" BOOLEAN NOT NULL DEFAULT false,
    "view_duration_seconds" INTEGER NOT NULL DEFAULT 0,
    "view_count" INTEGER NOT NULL DEFAULT 0,
    "last_viewed_at" TIMESTAMP(3),
    "last_action_at" TIMESTAMP(3),
    "last_action_type" "RecommendationActionType",
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_event_interactions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "organization_messages_organization_id_created_at_idx" ON "organization_messages"("organization_id", "created_at");

-- CreateIndex
CREATE INDEX "organization_messages_user_id_idx" ON "organization_messages"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "user_recommendation_profiles_user_id_key" ON "user_recommendation_profiles"("user_id");

-- CreateIndex
CREATE INDEX "user_recommendation_profiles_country_code_idx" ON "user_recommendation_profiles"("country_code");

-- CreateIndex
CREATE INDEX "user_recommendation_profiles_updated_at_idx" ON "user_recommendation_profiles"("updated_at");

-- CreateIndex
CREATE INDEX "user_event_interactions_user_id_updated_at_idx" ON "user_event_interactions"("user_id", "updated_at");

-- CreateIndex
CREATE INDEX "user_event_interactions_event_id_updated_at_idx" ON "user_event_interactions"("event_id", "updated_at");

-- CreateIndex
CREATE INDEX "user_event_interactions_user_id_is_liked_idx" ON "user_event_interactions"("user_id", "is_liked");

-- CreateIndex
CREATE INDEX "user_event_interactions_user_id_is_disliked_idx" ON "user_event_interactions"("user_id", "is_disliked");

-- CreateIndex
CREATE INDEX "user_event_interactions_user_id_is_saved_idx" ON "user_event_interactions"("user_id", "is_saved");

-- CreateIndex
CREATE UNIQUE INDEX "user_event_interactions_user_id_event_id_key" ON "user_event_interactions"("user_id", "event_id");

-- AddForeignKey
ALTER TABLE "organization_messages" ADD CONSTRAINT "organization_messages_organization_id_fkey" FOREIGN KEY ("organization_id") REFERENCES "organization_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "organization_messages" ADD CONSTRAINT "organization_messages_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_recommendation_profiles" ADD CONSTRAINT "user_recommendation_profiles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_event_interactions" ADD CONSTRAINT "user_event_interactions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_event_interactions" ADD CONSTRAINT "user_event_interactions_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;
