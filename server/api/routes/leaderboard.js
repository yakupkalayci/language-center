const express = require("express");
const prisma = require("../lib/prismaClient");
const Response = require("../lib/Response");
const auth = require("../lib/auth")();

const router = express.Router();

const TIME_ZONE = "Europe/Istanbul";
const TOP_LIMIT = 20;

const PERIODS = {
  week: 7,
  month: 30,
};

// Puanlama: düzenliliği ödüllendirir, toplu eklemeyle şişirmeyi sınırlar.
const SCORING = {
  activeDay: 10, // kelime eklenen ya da tekrar yapılan her gün
  wordAdded: 2,
  wordReviewed: 1,
  dailyCap: 20, // günlük sayılan en fazla ekleme / tekrar
};

const toNumber = (value) => Number(value ?? 0);

// Başkalarına yalnızca "Ad S." gösterilir.
const displayName = (firstName, lastName) => {
  const rawFirst = (firstName || "").trim();
  const first = rawFirst
    ? rawFirst.charAt(0).toLocaleUpperCase("tr-TR") + rawFirst.slice(1)
    : "Kullanıcı";
  const initial = (lastName || "").trim().charAt(0);
  return initial ? `${first} ${initial.toLocaleUpperCase("tr-TR")}.` : first;
};

async function getScores(days) {
  // Tarihler UTC saklanıyor; gün sınırları Türkiye saatine göre hesaplanır.
  const rows = await prisma.$queryRaw`
    WITH bounds AS (
      SELECT (((now() AT TIME ZONE ${TIME_ZONE})::date - ${days - 1}::int)::timestamp
               AT TIME ZONE ${TIME_ZONE}) AT TIME ZONE 'UTC' AS start_utc
    ),
    added AS (
      SELECT w."userId",
             ((w."createdAt" AT TIME ZONE 'UTC') AT TIME ZONE ${TIME_ZONE})::date AS day,
             LEAST(COUNT(*), ${SCORING.dailyCap}::int) AS added,
             0::bigint AS reviewed
      FROM "Word" w, bounds b
      -- Hazır paketten toplu eklenen kelimeler puan getirmez.
      WHERE w."createdAt" >= b.start_utc AND w."packId" IS NULL
      GROUP BY 1, 2
    ),
    reviewed AS (
      SELECT l."userId",
             ((l."reviewedAt" AT TIME ZONE 'UTC') AT TIME ZONE ${TIME_ZONE})::date AS day,
             0::bigint AS added,
             LEAST(COUNT(*), ${SCORING.dailyCap}::int) AS reviewed
      FROM "ReviewLog" l, bounds b
      WHERE l."reviewedAt" >= b.start_utc
      GROUP BY 1, 2
    ),
    daily AS (
      SELECT "userId", day, SUM(added) AS added, SUM(reviewed) AS reviewed
      FROM (SELECT * FROM added UNION ALL SELECT * FROM reviewed) t
      GROUP BY 1, 2
    )
    SELECT d."userId" AS "userId",
           COUNT(*) AS "activeDays",
           SUM(d.added) AS "wordsAdded",
           SUM(d.reviewed) AS "wordsReviewed",
           u."firstName" AS "firstName",
           u."lastName" AS "lastName",
           COALESCE(s."showOnLeaderboard", true) AS "isVisible"
    FROM daily d
    JOIN "User" u ON u.id = d."userId"
    LEFT JOIN "Settings" s ON s."userId" = u.id
    GROUP BY d."userId", u."firstName", u."lastName", s."showOnLeaderboard"
  `;

  return rows.map((row) => {
    const activeDays = toNumber(row.activeDays);
    const wordsAdded = toNumber(row.wordsAdded);
    const wordsReviewed = toNumber(row.wordsReviewed);
    return {
      userId: row.userId,
      firstName: row.firstName,
      lastName: row.lastName,
      isVisible: row.isVisible,
      activeDays,
      wordsAdded,
      wordsReviewed,
      score:
        activeDays * SCORING.activeDay +
        wordsAdded * SCORING.wordAdded +
        wordsReviewed * SCORING.wordReviewed,
    };
  });
}

router.get("/", auth.authenticate(), async (req, res) => {
  try {
    const userId = req.user.id;
    const period = PERIODS[req.query.period] ? req.query.period : "week";
    const days = PERIODS[period];

    const scores = await getScores(days);

    // Gizli kullanıcılar başkalarının listesinde görünmez; kendini her zaman görür.
    const ranked = scores
      .filter((entry) => entry.isVisible || entry.userId === userId)
      .sort(
        (a, b) =>
          b.score - a.score ||
          b.activeDays - a.activeDays ||
          a.userId.localeCompare(b.userId)
      );

    // Eşit puana eşit sıra (1, 2, 2, 4).
    let previousScore = null;
    let previousRank = 0;
    ranked.forEach((entry, index) => {
      entry.rank = entry.score === previousScore ? previousRank : index + 1;
      previousScore = entry.score;
      previousRank = entry.rank;
    });

    const toPublic = (entry) => ({
      rank: entry.rank,
      name: displayName(entry.firstName, entry.lastName),
      isMe: entry.userId === userId,
      score: entry.score,
      activeDays: entry.activeDays,
      wordsAdded: entry.wordsAdded,
      wordsReviewed: entry.wordsReviewed,
    });

    const settings = await prisma.settings.findUnique({
      where: { userId },
      select: { showOnLeaderboard: true },
    });
    const mine = ranked.find((entry) => entry.userId === userId);

    res.json(
      Response.successResponse({
        period,
        days,
        scoring: SCORING,
        totalParticipants: ranked.length,
        entries: ranked.slice(0, TOP_LIMIT).map(toPublic),
        me: {
          ...(mine
            ? toPublic(mine)
            : {
                rank: null,
                name: displayName(req.user.firstName, req.user.lastName),
                isMe: true,
                score: 0,
                activeDays: 0,
                wordsAdded: 0,
                wordsReviewed: 0,
              }),
          isVisible: settings?.showOnLeaderboard ?? true,
        },
      })
    );
  } catch (err) {
    const errorResponse = Response.errorResponse(err);
    res.status(errorResponse.code).json(errorResponse);
  }
});

module.exports = router;
