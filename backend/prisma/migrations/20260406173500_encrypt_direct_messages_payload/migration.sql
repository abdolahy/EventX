-- Rename plaintext column to encrypted payload storage
ALTER TABLE "direct_messages"
RENAME COLUMN "content" TO "content_encrypted";

-- Add SSH2-style cipher metadata fields (IV + MAC)
ALTER TABLE "direct_messages"
ADD COLUMN "encryption_iv" TEXT,
ADD COLUMN "encryption_mac" TEXT;

-- Preserve legacy rows created before encryption rollout
UPDATE "direct_messages"
SET
  "encryption_iv" = '',
  "encryption_mac" = ''
WHERE "encryption_iv" IS NULL
   OR "encryption_mac" IS NULL;

ALTER TABLE "direct_messages"
ALTER COLUMN "encryption_iv" SET NOT NULL,
ALTER COLUMN "encryption_mac" SET NOT NULL;
