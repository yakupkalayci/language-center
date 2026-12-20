const express = require("express");
const prisma = require('../lib/prismaClient');
const Enum = require("../config/Enum");
const Response = require("../lib/Response");
const CustomError = require("../lib/Error");
const auth = require("../lib/auth")();
const { getDailyReview, recordReview } = require("../lib/review");

const router = express.Router();

const MAX_SEARCH_LENGTH = 100;

// ?search= değerini kelime, açıklama ve benzer kelimelerde (büyük/küçük harf
// duyarsız) arayan Prisma koşuluna çevirir. Boş aramada null döner.
const buildWordSearch = (rawSearch) => {
  if (typeof rawSearch !== "string") return null;
  const trimmed = rawSearch.trim().slice(0, MAX_SEARCH_LENGTH);
  if (!trimmed) return null;
  // Prisma "contains" LIKE kullanır: %, _ ve \ joker sayılmasın diye kaçırılır.
  const search = trimmed.replace(/[\\%_]/g, "\\$&");
  return {
    OR: [
      { word: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
      { synonyms: { contains: search, mode: "insensitive" } },
    ],
  };
};

const MAX_RANDOM_WORDS = 50;

// Oyunlar için: kullanıcının TÜM kelimeleri arasından rastgele en fazla `count` kelime.
// total, kullanıcının toplam kelime sayısıdır (oyunların en az kelime kontrolü için).
router.get("/random", auth.authenticate(), async (req, res) => {
  try {
    const userId = req.user.id;
    const requested = Number.parseInt(req.query.count, 10);
    const count = Number.isFinite(requested)
      ? Math.min(Math.max(requested, 1), MAX_RANDOM_WORDS)
      : 10;

    const [words, total] = await Promise.all([
      prisma.$queryRaw`
        SELECT "id", "word", "type", "description", "examples", "synonyms"
        FROM "Word"
        WHERE "userId" = ${userId}
        ORDER BY random()
        LIMIT ${count}
      `,
      prisma.word.count({ where: { userId } }),
    ]);

    res.json(Response.successResponse({ words, total }));
  } catch (err) {
    const errorResponse = Response.errorResponse(err);
    res.status(errorResponse.code).json(errorResponse);
  }
});

router.get("/", auth.authenticate(), async (req, res) => {
  try {
    const userId = req.user.id;
    const page = Number(req.query.pageIndex) || 1;
    const pageSize = Number(req.query.pageSize) || 10;
    const dateType = req.query.dateType;

    const skip = (page - 1) * pageSize;

    // timezone-aware boundaries
    // client can pass tzOffset in minutes (the value returned by new Date().getTimezoneOffset())
    // example: for UTC+3 tzOffset === -180
    const tzOffset = Number(req.query.tzOffset) || 0;
    const tzMs = tzOffset * 60 * 1000;

    let startDate;
    let endDate;
    if (dateType) {
      // compute client's local Y/M/D by shifting now by -tzOffset
      const shiftedNow = new Date(Date.now() - tzMs);
      const Y = shiftedNow.getUTCFullYear();
      const M = shiftedNow.getUTCMonth();
      const D = shiftedNow.getUTCDate();

      if (dateType === 'day') {
        // client's local midnight in UTC = Date.UTC(Y,M,D) + tzMs
        const startEpoch = Date.UTC(Y, M, D) + tzMs;
        startDate = new Date(startEpoch);
      } else if (dateType === 'week') {
        // start = local date -7 days at local midnight, end = local date -1 day end of day
        const startEpoch = Date.UTC(Y, M, D - 7) + tzMs;
        const endEpoch = Date.UTC(Y, M, D - 1) + tzMs + (24 * 60 * 60 * 1000 - 1);
        startDate = new Date(startEpoch);
        endDate = new Date(endEpoch);
      } else if (dateType === 'month') {
        // start = same local day last month at local midnight, end = local date -7 days end of day
        const startEpoch = Date.UTC(Y, M - 1, D) + tzMs;
        const endEpoch = Date.UTC(Y, M, D - 7) + tzMs + (24 * 60 * 60 * 1000 - 1);
        startDate = new Date(startEpoch);
        endDate = new Date(endEpoch);
      }
    }

    const searchFilter = buildWordSearch(req.query.search);

    // shared where clause for both findMany and count
    const where = {
      userId,
      ...(startDate ? {
        updatedAt: {
          gte: startDate,
          ...(endDate ? { lte: endDate } : {})
        }
      } : {}),
      ...(searchFilter || {})
    };
    
    const [words, total] = await Promise.all([
      prisma.word.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: {
          updatedAt: 'desc'
        },

      }),
      prisma.word.count({ where })
    ]);

    const totalPages = Math.ceil(total / pageSize);

    res.json(Response.successResponse({
      words,
      pagination: {
        total,
        page,
        pageSize,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    }));
  } catch (err) {
    const errorResponse = Response.errorResponse(err);
    res.status(errorResponse.code).json(errorResponse);
  }
});

router.post("/", auth.authenticate(), async (req, res) => {
  try {
    const userId = req.user.id;
    const data = { userId, ...req.body };
    
    await prisma.word.create({
      data
    });

    res.json(Response.successResponse({
      title: 'Kelime eklendi'
    }));

  } catch (err) {
    const errorResponse = Response.errorResponse(err);
    res.status(errorResponse.code).json(errorResponse);
  }
});

router.put("/:id", auth.authenticate(), async (req, res) => {
  try {
    const userId = req.user.id;
    const wordId = req.params.id;
    const wordData = req.body;
    const updatedWord = await prisma.word.update({
      where: {userId, id:wordId},
      data: wordData
    });

    res.json(Response.successResponse({
      updatedWord
    }));
  } catch(err) {
    const errorResponse = Response.errorResponse(err);
    res.status(errorResponse.code).json(errorResponse);
  }
});

router.delete("/:id", auth.authenticate(), async (req, res) => {
  try {
    const userId = req.user.id;
    const wordId = req.params.id;
    await prisma.word.delete({
      where: { userId, id: wordId },
    });
    res.status(Enum.HTTPS_CODES.OK)
      .json(Response.successResponse({ title: "Kelime silindi", message: "Kelime başarıyla silindi." }));
  } catch (err) {
    const errorResponse = Response.errorResponse(err);
    res.status(errorResponse.code).json(errorResponse);
  }
});

router.get("/daily-learning", auth.authenticate(), async (req, res) => {
  try {
    const { words, stats } = await getDailyReview(req.user.id);
    res.json(Response.successResponse({ words, stats }));
  } catch (err) {
    const errorResponse = Response.errorResponse(err);
    res.status(errorResponse.code).json(errorResponse);
  }
});

// Günlük tekrardaki cevap. body.remembered: true = "Biliyorum", false = "Tekrar göster".
// Eski istemciler gövde göndermez; o durumda "Biliyorum" sayılır.
router.post("/daily-learning/:id/mark-learned", auth.authenticate(), async (req, res) => {
  try {
    const userId = req.user.id;
    const remembered = req.body?.remembered !== false;

    const next = await recordReview(userId, req.params.id, remembered);
    if (!next) {
      throw new CustomError(Enum.HTTPS_CODES.NOT_FOUND, "Bulunamadı", "Kelime bulunamadı.");
    }

    const { words } = await getDailyReview(userId);
    if (words.length === 0) {
      await prisma.settings.update({
        where: { userId },
        data: { showDailyLearningWordModal: false },
      });
    }

    res.json(Response.successResponse({
      title: 'Kelime işaretlendi',
      message: 'Kelime başarıyla işaretlendi.',
      nextReviewAt: next.nextReviewAt,
      reviewStage: next.reviewStage,
    }));
  } catch (err) {
    const errorResponse = Response.errorResponse(err);
    res.status(errorResponse.code).json(errorResponse);
  }
});

router.get("/learned", auth.authenticate(), async (req, res) => {
  try {
    const userId = req.user.id;
    const page = Number(req.query.pageIndex) || 1;
    const pageSize = Number(req.query.pageSize) || 10;

    const startDate = req.query.startDate;
    const endDate = req.query.endDate;

    if (!startDate || !endDate) {
      throw new CustomError(
        Enum.HTTPS_CODES.BAD_REQUEST,
        "Hata.",
        "Başlangıç ve bitiş tarihi girilmesi zorunludur."
      );
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    end.setHours(23,59,59,999);

    const skip = (page - 1) * pageSize;

    const searchFilter = buildWordSearch(req.query.search);
    // Arama yalnızca listeyi daraltır; günlük grafik tüm aralığı göstermeye devam eder.
    const listWhere = {
      userId,
      learnedAt: {
        gte: start,
        lte: end
      },
      ...(searchFilter ? { word: searchFilter } : {})
    };

    const [words, total, dailyCounts] = await Promise.all([
      prisma.learnedWord.findMany({
        where: listWhere,
        skip,
        take: pageSize,
        include: {word: true},
        orderBy: {
          learnedAt: 'desc'
        }
      }),
      prisma.learnedWord.count({ where: listWhere }),
      prisma.$queryRaw`
    SELECT
      DATE("learnedAt") as date,
      COUNT(*)::int as count
    FROM "LearnedWord"
    WHERE
      "userId" = ${userId}
      AND "learnedAt" >= ${start}
      AND "learnedAt" <= ${end}
    GROUP BY DATE("learnedAt")
    ORDER BY DATE("learnedAt")
  `,
    ]);

    const totalPages = Math.ceil(total / pageSize);

    res.json(Response.successResponse({
      words,
      pagination: {
        total,
        page,
        pageSize,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      },
      dailyCounts,
    }));
  } catch (err) {
    const errorResponse = Response.errorResponse(err);
    res.status(errorResponse.code).json(errorResponse);
  }
});

router.post("/:id/mark-unlearned", auth.authenticate(), async (req, res) => {
  try {
    const userId = req.user.id;
    const wordId = req.params.id;

    await prisma.learnedWord.delete({
      where: {
        userId_wordId: {
          userId,
          wordId
        }
      }
    });

    // Öğrenilmedi işaretlenen kelime baştan, hemen tekrara girer.
    await prisma.word.updateMany({
      where: { id: wordId, userId },
      data: { reviewStage: 0, nextReviewAt: new Date() },
    });

    res.json(Response.successResponse({
      title: 'Kelime öğrenilmedi olarak işaretlendi',
      message: 'Kelime başarıyla öğrenilmedi olarak işaretlendi.',
    }));
  } catch (err) {
    const errorResponse = Response.errorResponse(err);
    res.status(errorResponse.code).json(errorResponse);
  }
});

module.exports = router;