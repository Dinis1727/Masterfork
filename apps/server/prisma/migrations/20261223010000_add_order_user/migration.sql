-- AlterTable
ALTER TABLE "orders" ADD COLUMN     "userId" TEXT;

-- CreateIndex
CREATE INDEX "orders_userId_idx" ON "orders"("userId");
