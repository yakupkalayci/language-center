const express = require("express");
const bcrypt = require("bcrypt");
const is = require("is_js");
const config = require("../config");
const prisma = require('../lib/prismaClient');
const { getDailyReview } = require("../lib/review");
const Enum = require("../config/Enum");
const rateLimit = require("express-rate-limit");
const Response = require("../lib/Response");
const CustomError = require("../lib/Error");
const auth = require("../lib/auth")();
const { sendError } = require("../lib/http");
const { verifyGoogleCredential } = require("../lib/google");
const { issueSession, clearSessionCookies, wantsTokensInBody } = require("../lib/session");

const router = express.Router();

const NAME_MAX_LENGTH = 80;
const DAILY_WORD_COUNT_MAX = 500;
// Aynı refresh token'ın eşzamanlı iki istekte kullanılması (ör. mobilde paralel istekler,
// React StrictMode) hırsızlık sayılmasın diye tanınan kısa pencere.
const REFRESH_REUSE_GRACE_MS = 30 * 1000;

const limiter = (max) => {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max: max ?? 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      status: "error",
      code: Enum.HTTPS_CODES.TOO_MANY_REQUESTS,
      error: { title: "Çok fazla istek", description: "Lütfen biraz sonra tekrar deneyin." },
    },
  });
};

const badRequest = (description, title = "Hatalı istek") =>
  new CustomError(Enum.HTTPS_CODES.BAD_REQUEST, title, description);

const unauthorized = (description) =>
  new CustomError(Enum.HTTPS_CODES.UNAUTHORIZED, 'Unauthorized', description);

const checkPassword = (password) => typeof password === "string" && Enum.PASS_REGEX.test(password);

const isNonEmptyString = (value) => typeof value === "string" && value.trim().length > 0;

const toSafeUser = (user) => {
  const { password, googleId, ...rest } = user;
  return { ...rest, hasPassword: Boolean(password) };
};

// Şifre ve Google girişinin ortak sonu: tekrar penceresi bilgisini günceller, oturumu açar.
const openSession = async (req, res, userId) => {
  // Bugün tekrar bekleyen kelime varsa girişte tekrar penceresi açılır.
  const { words: pendingReviewWords } = await getDailyReview(userId);
  const showDailyLearningWordModal = pendingReviewWords.length > 0;

  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      settings: {
        upsert: {
          update: { showDailyLearningWordModal },
          create: { dailyWordCount: 5, accentChoice: Enum.ACCENT_CHOICES.US, showDailyLearningWordModal },
        }
      },
    },
    include: {
      settings: true
    }
  });

  const tokens = await issueSession(res, userId);

  return {
    status: "success",
    userData: toSafeUser(user),
    ...(wantsTokensInBody(req) ? tokens : {}),
  };
};

router.post("/register", limiter(10), async (req, res) => {
  try {
    const { email, password, firstName, lastName } = req.body || {};

    if (![email, password, firstName, lastName].every(isNonEmptyString)) {
      throw badRequest("Lütfen tüm alanları doldurunuz.", "Hata.");
    }

    if (is.not.email(email)) {
      throw badRequest("Geçersiz e-posta adresi.", "Hata.");
    }

    if (firstName.trim().length > NAME_MAX_LENGTH || lastName.trim().length > NAME_MAX_LENGTH) {
      throw badRequest("Ad ve soyad en fazla 80 karakter olabilir.", "Hata.");
    }

    if (!checkPassword(password)) {
      throw badRequest(
        "Parola en az 8 karakter olmalı; büyük harf, küçük harf, rakam ve @$!%*?& karakterlerinden birini içermelidir.",
        "Hata."
      );
    }

    const isNotUniqueEmail = await prisma.user.findUnique({ where: { email } });

    if (isNotUniqueEmail) {
      throw badRequest("Lütfen başka bir e-posta adresi giriniz.", "Hata, Kullanıcı kayıtlı");
    }

    const hashedPassword = await bcrypt.hash(password, config.SECURITY.BCRYPT_SALT_ROUNDS);

    // Yalnızca izin verilen alanlar yazılır: gövdeden "role" vb. gönderilip
    // kendini admin yapmak mümkün olmasın.
    await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        settings: {
          create: {
            dailyWordCount: 5,
            accentChoice: Enum.ACCENT_CHOICES.US,
          }
        }
      }
    });

    res
      .status(Enum.HTTPS_CODES.OK)
      .json(
        Response.successResponse({ title: "Hesap oluşturuldu.", message: "Uygulamaya giriş yaparak kullanmaya başlayabilirsiniz." })
      );
  } catch (err) {
    sendError(res, err);
  }
});

// Şifre denemeleri iki uçtan da yapılabildiği için sınır ortaktır.
const loginLimiter = limiter(10);

router.post("/login", loginLimiter, async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!isNonEmptyString(email) || typeof password !== "string" || !password) {
      throw badRequest("Eposta veya parola hatalı.");
    }

    const user = await prisma.user.findUnique({ where: { email } });

    // Yalnızca Google ile açılan hesapların şifresi yoktur.
    if (!user || !user.password || !(await bcrypt.compare(password, user.password))) {
      throw badRequest("Eposta veya parola hatalı.");
    }

    res.json(await openSession(req, res, user.id));
  } catch (err) {
    sendError(res, err);
  }
});

// Google ile giriş / kayıt. Gövde: { credential: <Google ID token>, password? }
// Kayıtta e-posta doğrulanmadığı için, aynı e-postayla açılmış şifreli bir hesap Google'a
// kendiliğinden bağlanmaz: başkası bu adresle önceden hesap açmış olabilir. Bağlamak için
// hesabın şifresi de istenir (409 + reason: GOOGLE_LINK_REQUIRED).
router.post("/google", loginLimiter, async (req, res) => {
  try {
    const { credential, password } = req.body || {};
    if (!isNonEmptyString(credential)) {
      throw badRequest("Google kimlik bilgisi eksik.");
    }

    const google = await verifyGoogleCredential(credential);
    let user = await prisma.user.findUnique({ where: { googleId: google.googleId } });
    let isNewUser = false;

    if (!user) {
      const existing = await prisma.user.findFirst({
        where: { email: { equals: google.email, mode: "insensitive" } },
      });

      if (existing) {
        if (existing.googleId || !existing.password) {
          throw new CustomError(
            Enum.HTTPS_CODES.CONFLICT,
            "Hesap bağlanamadı",
            "Bu e-posta adresi başka bir hesapta kullanılıyor."
          );
        }
        if (typeof password !== "string" || !password) {
          throw new CustomError(
            Enum.HTTPS_CODES.CONFLICT,
            "Bu e-posta zaten kayıtlı",
            "Google hesabını bağlamak için mevcut şifreni bir kez gir.",
            "GOOGLE_LINK_REQUIRED"
          );
        }
        if (!(await bcrypt.compare(password, existing.password))) {
          throw badRequest("Şifre hatalı.");
        }
        user = await prisma.user.update({
          where: { id: existing.id },
          data: { googleId: google.googleId },
        });
      } else {
        user = await prisma.user.create({
          data: {
            email: google.email,
            googleId: google.googleId,
            firstName: google.firstName.trim().slice(0, NAME_MAX_LENGTH),
            lastName: google.lastName.trim().slice(0, NAME_MAX_LENGTH),
          },
        });
        isNewUser = true;
      }
    }

    res.json({ ...(await openSession(req, res, user.id)), isNewUser });
  } catch (err) {
    sendError(res, err);
  }
});

// Refresh access token using refresh token cookie (web) or body.refresh_token (mobile)
router.post('/refresh', limiter(), async (req, res) => {
  try {
    const refreshToken = req.cookies?.refresh_token || req.body?.refresh_token;
    if (!refreshToken || typeof refreshToken !== "string") {
      throw unauthorized('No refresh token provided');
    }

    const stored = await prisma.refreshToken.findUnique({ where: { token: refreshToken } });
    if (!stored) {
      throw unauthorized('Invalid refresh token');
    }

    if (stored.revoked) {
      // Token az önce döndürüldüyse büyük ihtimalle eşzamanlı bir yenileme isteğidir:
      // yalnızca bu isteği reddet. Aksi halde token yeniden kullanılıyor (çalınmış olabilir):
      // kullanıcının tüm oturumlarını kapat.
      const recentRotation = await prisma.refreshToken.findFirst({
        where: {
          userId: stored.userId,
          revoked: false,
          createdAt: { gte: new Date(Date.now() - REFRESH_REUSE_GRACE_MS) },
        },
        select: { id: true },
      });
      if (!recentRotation) {
        await prisma.refreshToken.updateMany({ where: { userId: stored.userId }, data: { revoked: true } });
      }
      throw unauthorized('Refresh token revoked');
    }

    if (stored.expiresAt && new Date(stored.expiresAt) < new Date()) {
      await prisma.refreshToken.updateMany({ where: { token: refreshToken }, data: { revoked: true } });
      throw unauthorized('Refresh token expired');
    }

    const user = await prisma.user.findUnique({ where: { id: stored.userId }, select: { id: true } });
    if (!user) {
      throw unauthorized('User not found');
    }

    // Rotate: eskiyi iptal et, yenisini üret. updateMany ile koşullu iptal, iki eşzamanlı
    // isteğin aynı token'dan iki ayrı oturum üretmesini engeller.
    const { count } = await prisma.refreshToken.updateMany({
      where: { token: refreshToken, revoked: false },
      data: { revoked: true },
    });
    if (count === 0) {
      throw unauthorized('Refresh token revoked');
    }

    const tokens = await issueSession(res, user.id);
    res.json(Response.successResponse({
      title: 'Token Refreshed',
      ...(wantsTokensInBody(req) ? tokens : {}),
    }));
  } catch (err) {
    sendError(res, err);
  }
});

// Logout: revoke refresh token and clear cookies
router.post('/logout', limiter(), async (req, res) => {
  try {
    const refreshToken = req.cookies?.refresh_token || req.body?.refresh_token;
    if (refreshToken && typeof refreshToken === "string") {
      await prisma.refreshToken.updateMany({ where: { token: refreshToken }, data: { revoked: true } });
    }
    clearSessionCookies(res);
    res.json(Response.successResponse({ title: 'Logged out' }));
  } catch (err) {
    sendError(res, err);
  }
});

router.patch("/update-profile", limiter(), auth.authenticate(), async (req, res) => {
  try {
    const userId = req.user.id;
    const { firstName, lastName, email } = req.body || {};
    const updatedData = {};

    for (const [key, value] of Object.entries({ firstName, lastName, email })) {
      if (value !== undefined && value !== null && typeof value !== "string") {
        throw badRequest("Geçersiz alan değeri.", "Hatalı İstek");
      }
    }

    if (email && email !== req.user.email) {
      if (is.not.email(email)) {
        throw badRequest("Geçersiz E-Posta Adresi", "Hatalı İstek");
      }
      const existingUser = await prisma.user.findUnique({ where: { email } });

      if (existingUser && existingUser.id !== userId) {
        throw badRequest("Bu e-posta zaten kullanılıyor.", "Hatalı İstek");
      }
      updatedData.email = email;
    }

    if (firstName?.trim()) updatedData.firstName = firstName.trim().slice(0, NAME_MAX_LENGTH);
    if (lastName?.trim()) updatedData.lastName = lastName.trim().slice(0, NAME_MAX_LENGTH);

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updatedData,
      include: { settings: true },
    });

    res.json(Response.successResponse({
      title: 'Profil Güncellendi',
      message: 'Bilgileriniz başarıyla güncellendi.',
      user: toSafeUser(updatedUser)
    }));
  } catch (err) {
    sendError(res, err);
  }
});

// Kullanıcı yalnızca kendi hesabını silebilir. Başka kullanıcıları silmek admin panelinden yapılır.
router.delete("/delete/:userId", limiter(), auth.authenticate(), async (req, res) => {
  try {
    if (req.params.userId !== req.user.id) {
      throw new CustomError(
        Enum.HTTPS_CODES.FORBIDDEN,
        "Yetkisiz",
        "Yalnızca kendi hesabınızı silebilirsiniz."
      );
    }

    await prisma.user.delete({ where: { id: req.user.id } });
    clearSessionCookies(res);

    res.status(Enum.HTTPS_CODES.OK)
      .json(Response.successResponse({ title: "Hesap silindi", message: "Hesabınız başarıyla silindi." }));
  } catch (err) {
    sendError(res, err);
  }
});

router.patch("/update-password", limiter(), auth.authenticate(), async (req, res) => {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body || {};
    // Google ile açılan hesabın şifresi yoksa mevcut parola istenmeden belirlenir.
    const hasPassword = Boolean(req.user.password);
    if (typeof newPassword !== "string" || !newPassword) {
      throw badRequest("Yeni parola zorunludur.");
    }
    if (hasPassword && (typeof currentPassword !== "string" || !currentPassword)) {
      throw badRequest("Mevcut parola ve yeni parola zorunludur.");
    }

    if (!checkPassword(newPassword)) {
      throw badRequest("Yeni parola kriterlere uymuyor.");
    }

    if (hasPassword && !(await bcrypt.compare(currentPassword, req.user.password))) {
      throw badRequest("Mevcut parola yanlış.");
    }

    const hashedPassword = await bcrypt.hash(newPassword, config.SECURITY.BCRYPT_SALT_ROUNDS);
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword }
    });

    res.json(Response.successResponse({
      title: "Parola Güncellendi",
      message: "Parolanız başarıyla değiştirildi."
    }));
  } catch (err) {
    sendError(res, err);
  }
});

// Return current user (with settings, so web and mobile get the same shape as login)
router.get('/me', auth.authenticate(), async (req, res) => {
  try {
    const settings = await prisma.settings.findUnique({ where: { userId: req.user.id } });
    res.json(Response.successResponse({ user: { ...toSafeUser(req.user), settings } }));
  } catch (err) {
    sendError(res, err);
  }
});

router.put("/update-settings", limiter(), auth.authenticate(), async (req, res) => {
  try {
    const userId = req.user.id;
    const { dailyWordCount, accentChoice, showOnLeaderboard } = req.body || {};
    const data = {};

    if (dailyWordCount !== undefined) {
      const count = Number(dailyWordCount);
      if (!Number.isInteger(count) || count < 0 || count > DAILY_WORD_COUNT_MAX) {
        throw badRequest(`Günlük kelime sayısı 0 ile ${DAILY_WORD_COUNT_MAX} arasında olmalıdır.`);
      }
      data.dailyWordCount = count;
    }

    if (accentChoice !== undefined) {
      if (!Object.values(Enum.ACCENT_CHOICES).includes(accentChoice)) {
        throw badRequest("Geçersiz aksan seçimi.");
      }
      data.accentChoice = accentChoice;
    }

    if (typeof showOnLeaderboard === "boolean") data.showOnLeaderboard = showOnLeaderboard;

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        settings: {
          upsert: {
            update: data,
            create: {
              dailyWordCount: 5,
              accentChoice: Enum.ACCENT_CHOICES.US,
              ...data,
            },
          }
        }
      },
      include: {
        settings: true
      }
    });

    res.json(Response.successResponse({
      title: "Ayarlar Güncellendi",
      message: "Kullanıcı ayarlarınız başarıyla güncellendi.",
      user: toSafeUser(updatedUser)
    }));
  } catch (err) {
    sendError(res, err);
  }
});

module.exports = router;
