-- AlterTable
ALTER TABLE "Settings" ADD COLUMN     "showOnLeaderboard" BOOLEAN NOT NULL DEFAULT true;

-- CreateIndex
CREATE INDEX "Word_createdAt_idx" ON "Word"("createdAt");

-- CreateIndex
CREATE INDEX "LearnedWord_learnedAt_idx" ON "LearnedWord"("learnedAt");
