-- AlterTable
ALTER TABLE "Media" ADD COLUMN     "packId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Media_userId_packId_key" ON "Media"("userId", "packId");

