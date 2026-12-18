-- AlterTable
ALTER TABLE "Word" ADD COLUMN     "lastReviewedAt" TIMESTAMP(3),
ADD COLUMN     "nextReviewAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "reviewStage" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "ReviewLog" (
    "id" TEXT NOT NULL,
    "reviewedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "remembered" BOOLEAN NOT NULL,
    "userId" TEXT NOT NULL,
    "wordId" TEXT NOT NULL,

    CONSTRAINT "ReviewLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ReviewLog_userId_reviewedAt_idx" ON "ReviewLog"("userId", "reviewedAt");

-- CreateIndex
CREATE INDEX "ReviewLog_reviewedAt_idx" ON "ReviewLog"("reviewedAt");

-- CreateIndex
CREATE INDEX "Word_userId_nextReviewAt_idx" ON "Word"("userId", "nextReviewAt");

-- AddForeignKey
ALTER TABLE "ReviewLog" ADD CONSTRAINT "ReviewLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReviewLog" ADD CONSTRAINT "ReviewLog_wordId_fkey" FOREIGN KEY ("wordId") REFERENCES "Word"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Backfill: mevcut veriyi aralıklı tekrara taşı.
-- Öğrenilmemiş kelimeler eklendikleri andan beri tekrar bekliyor.
UPDATE "Word" SET "nextReviewAt" = "createdAt";

-- Öğrenilmiş kelimeler 1. aşamada: öğrenildikten 1 gün sonra yeniden tekrara gelir
-- (çoğu için bu tarih geçmiş olduğundan hemen tekrar listesine düşerler).
UPDATE "Word" w
SET "reviewStage" = 1,
    "lastReviewedAt" = l."learnedAt",
    "nextReviewAt" = l."learnedAt" + INTERVAL '1 day'
FROM "LearnedWord" l
WHERE l."wordId" = w.id AND l."userId" = w."userId";

-- Geçmiş "öğrendim" işaretleri tekrar kaydı sayılır; liderlik tablosu geçmişi korunur.
INSERT INTO "ReviewLog" ("id", "reviewedAt", "remembered", "userId", "wordId")
SELECT 'rl_' || l.id, l."learnedAt", true, l."userId", l."wordId"
FROM "LearnedWord" l;
