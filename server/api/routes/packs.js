const express = require("express");
const prisma = require("../lib/prismaClient");
const Enum = require("../config/Enum");
const Response = require("../lib/Response");
const CustomError = require("../lib/Error");
const auth = require("../lib/auth")();
const { checkActivation } = require("../lib/activation");
const { WORD_PACKS, getPack } = require("../data/wordPacks");

const router = express.Router();

const PREVIEW_SIZE = 6;

// Kullanıcının listesinde zaten bulunan paket kelimeleri (büyük/küçük harf duyarsız).
async function getOwnedWords(userId, words) {
  const owned = await prisma.word.findMany({
    where: {
      userId,
      OR: words.map((word) => ({ word: { equals: word, mode: "insensitive" } })),
    },
    select: { word: true },
  });
  return new Set(owned.map((row) => row.word.toLowerCase()));
}

router.get("/", auth.authenticate(), async (req, res) => {
  try {
    const allWords = WORD_PACKS.flatMap((pack) => pack.words.map((w) => w.word));
    const owned = await getOwnedWords(req.user.id, allWords);

    const packs = WORD_PACKS.map((pack) => ({
      id: pack.id,
      title: pack.title,
      level: pack.level,
      description: pack.description,
      wordCount: pack.words.length,
      addedCount: pack.words.filter((w) => owned.has(w.word.toLowerCase())).length,
      preview: pack.words.slice(0, PREVIEW_SIZE).map((w) => w.word),
    }));

    res.json(Response.successResponse({ packs }));
  } catch (err) {
    const errorResponse = Response.errorResponse(err);
    res.status(errorResponse.code).json(errorResponse);
  }
});

// Paketin tüm kelimeleri; kullanıcının listesinde olanlar işaretli.
router.get("/:id", auth.authenticate(), async (req, res) => {
  try {
    const pack = getPack(req.params.id);
    if (!pack) {
      throw new CustomError(Enum.HTTPS_CODES.NOT_FOUND, "Bulunamadı", "Kelime paketi bulunamadı.");
    }
    const owned = await getOwnedWords(req.user.id, pack.words.map((w) => w.word));
    res.json(Response.successResponse({
      pack: {
        id: pack.id,
        title: pack.title,
        level: pack.level,
        description: pack.description,
        words: pack.words.map((w) => ({ ...w, isAdded: owned.has(w.word.toLowerCase()) })),
      },
    }));
  } catch (err) {
    const errorResponse = Response.errorResponse(err);
    res.status(errorResponse.code).json(errorResponse);
  }
});

// Paketteki kelimelerden listede olmayanları ekler. Zaten var olanlara dokunmaz.
// body.words verilirse yalnızca o kelimeler eklenir; verilmezse paketin tamamı.
router.post("/:id/add", auth.authenticate(), async (req, res) => {
  try {
    const userId = req.user.id;
    const pack = getPack(req.params.id);
    if (!pack) {
      throw new CustomError(Enum.HTTPS_CODES.NOT_FOUND, "Bulunamadı", "Kelime paketi bulunamadı.");
    }

    let selected = pack.words;
    if (Array.isArray(req.body?.words)) {
      const wanted = new Set(
        req.body.words.filter((w) => typeof w === "string").map((w) => w.toLowerCase())
      );
      selected = pack.words.filter((w) => wanted.has(w.word.toLowerCase()));
      if (selected.length === 0) {
        throw new CustomError(Enum.HTTPS_CODES.BAD_REQUEST, "Kelime seçilmedi", "Eklemek için en az bir kelime seç.");
      }
    }

    const owned = await getOwnedWords(userId, selected.map((w) => w.word));
    const toAdd = selected.filter((w) => !owned.has(w.word.toLowerCase()));

    // Paket sırası korunsun diye her kelimeye bir milisaniye arayla tarih verilir:
    // günlük tekrar en eski tarihliden başlar.
    const base = Date.now();
    const { count } = await prisma.word.createMany({
      data: toAdd.map((w, index) => {
        const at = new Date(base + index);
        return { ...w, userId, packId: pack.id, createdAt: at, nextReviewAt: at };
      }),
      skipDuplicates: true,
    });

    const activation = count ? await checkActivation(userId) : null;

    res.json(Response.successResponse({
      activation,
      added: count,
      skipped: selected.length - count,
      title: count ? `${count} kelime eklendi` : "Seçtiğin kelimelerin hepsi zaten listende",
    }));
  } catch (err) {
    const errorResponse = Response.errorResponse(err);
    res.status(errorResponse.code).json(errorResponse);
  }
});

module.exports = router;
