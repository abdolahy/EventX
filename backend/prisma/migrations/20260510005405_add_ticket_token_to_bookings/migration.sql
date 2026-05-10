-- AlterTable
ALTER TABLE "bookings" ADD COLUMN "ticket_token" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "bookings_ticket_token_key" ON "bookings"("ticket_token");
