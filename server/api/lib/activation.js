const prisma = require("./prismaClient");

// Aktivasyon: kullanıcı kayıttan sonraki ilk 24 saatte listesinde en az 5 kelime tuttu
// ve en az 1 tekrar yaptıysa "aktive" olmuş sayılır. Ürünün değerini gördüğü an budur;
// büyüme deneyleri bu oranla ölçülür (Umami'de "activated" olayı).
const ACTIVATION = { windowHours: 24, minWords: 5, minReviews: 1 };

// Kullanıcı bu çağrıyla aktive olduysa { hoursSinceSignup } döner, aksi hâlde null.
// Her kullanıcı yalnızca bir kez aktive olur. Hata isteği bozmasın diye yutulur.
async function checkActivation(userId) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { createdAt: true, activatedAt: true },
    });
    if (!user || user.activatedAt) return null;

    const deadline = new Date(user.createdAt.getTime() + ACTIVATION.windowHours * 3600 * 1000);
    const now = new Date();
    if (now > deadline) return null;

    const [words, reviews] = await Promise.all([
      prisma.word.count({ where: { userId } }),
      prisma.reviewLog.count({ where: { userId } }),
    ]);
    if (words < ACTIVATION.minWords || reviews < ACTIVATION.minReviews) return null;

    // Aynı anda gelen iki istekten yalnızca biri işaretlesin.
    const { count } = await prisma.user.updateMany({
      where: { id: userId, activatedAt: null },
      data: { activatedAt: now },
    });
    if (count !== 1) return null;

    return { hoursSinceSignup: Math.round(((now - user.createdAt) / 3600000) * 10) / 10 };
  } catch (err) {
    console.error("checkActivation failed:", err);
    return null;
  }
}

module.exports = { ACTIVATION, checkActivation };
