const prisma = require("./prismaClient");

// Aralıklı tekrar (Leitner benzeri). Kelime her "Biliyorum" cevabında bir
// aşama ilerler ve bir sonraki tekrarı aşağıdaki gün sayısı kadar ertelenir.
// "Tekrar göster" cevabı kelimeyi başa alır, ertesi gün yeniden sorulur.
const INTERVAL_DAYS = [1, 3, 7, 14, 30, 60];
const DEFAULT_DAILY_GOAL = 5;
const DAY_MS = 24 * 60 * 60 * 1000;

// Gün sınırları uygulamanın geri kalanıyla aynı: sunucunun yerel saati.
const startOfDay = (date = new Date()) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

const addDays = (date, days) => new Date(date.getTime() + days * DAY_MS);

function scheduleNext(currentStage, remembered, now = new Date()) {
  const today = startOfDay(now);
  if (!remembered) {
    return { reviewStage: 0, nextReviewAt: addDays(today, 1) };
  }
  const reviewStage = Math.min(currentStage + 1, INTERVAL_DAYS.length);
  return {
    reviewStage,
    nextReviewAt: addDays(today, INTERVAL_DAYS[reviewStage - 1]),
  };
}

/**
 * Bugünün tekrar listesi: tekrarı gelmiş kelimeler (en eskisi önce),
 * bugün zaten cevaplananlar düşüldükten sonra günlük hedef kadar.
 */
async function getDailyReview(userId, now = new Date()) {
  const today = startOfDay(now);
  const tomorrow = addDays(today, 1);

  const [settings, reviewedTodayRows, totalWords] = await Promise.all([
    prisma.settings.findUnique({ where: { userId }, select: { dailyWordCount: true } }),
    prisma.reviewLog.findMany({
      where: { userId, reviewedAt: { gte: today } },
      distinct: ["wordId"],
      select: { wordId: true },
    }),
    prisma.word.count({ where: { userId } }),
  ]);

  const dailyGoal = settings?.dailyWordCount || DEFAULT_DAILY_GOAL;
  const reviewedToday = reviewedTodayRows.length;
  const remaining = Math.max(0, dailyGoal - reviewedToday);

  const words = remaining
    ? await prisma.word.findMany({
        where: {
          userId,
          nextReviewAt: { lt: tomorrow },
          id: { notIn: reviewedTodayRows.map((row) => row.wordId) },
        },
        orderBy: [{ nextReviewAt: "asc" }, { createdAt: "asc" }],
        take: remaining,
      })
    : [];

  return { words, stats: { dailyGoal, reviewedToday, totalWords } };
}

/**
 * Bir kelimeye verilen cevabı kaydeder. Kelime kullanıcıya ait değilse null döner.
 */
async function recordReview(userId, wordId, remembered, now = new Date()) {
  const word = await prisma.word.findFirst({
    where: { id: wordId, userId },
    select: { id: true, reviewStage: true },
  });
  if (!word) return null;

  const next = scheduleNext(word.reviewStage, remembered, now);

  await prisma.$transaction([
    prisma.word.update({
      where: { id: word.id },
      data: { ...next, lastReviewedAt: now },
    }),
    prisma.reviewLog.create({
      data: { userId, wordId, remembered, reviewedAt: now },
    }),
    // "Öğrendiklerim" sayfası ilk kez bilinen kelimeyi gösterir.
    ...(remembered
      ? [
          prisma.learnedWord.upsert({
            where: { userId_wordId: { userId, wordId } },
            update: {},
            create: { userId, wordId },
          }),
        ]
      : []),
  ]);

  return next;
}

module.exports = { INTERVAL_DAYS, scheduleNext, getDailyReview, recordReview, startOfDay };
