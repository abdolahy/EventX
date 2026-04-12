-- AlterTable - Make password nullable for OAuth users
ALTER TABLE "users" ALTER COLUMN "password" DROP NOT NULL;

-- AlterTable - Add OAuth fields
ALTER TABLE "users" ADD COLUMN "oauth_provider" TEXT,
ADD COLUMN "oauth_provider_id" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "users_oauth_provider_oauth_provider_id_key" ON "users"("oauth_provider", "oauth_provider_id");
