const express = require("express");
const prisma = require("../lib/prismaClient");
const Enum = require("../config/Enum");
const Response = require("../lib/Response");
const CustomError = require("../lib/Error");
const auth = require("../lib/auth")();
const { checkActivation } = require("../lib/activation");
const { MEDIA_PACKS, getMediaPack } = require("../data/mediaPacks");

const router = express.Router();

const notFound = () =>
  new CustomError(Enum.HTTPS_CODES.NOT_FOUND, "Bulunamadı", "Dizi / film paketi bulunamadı.");

// Kullanıcının paketlerden oluşturduğu koleksiyonlar ve içlerindeki kelimeler.
async function getPackCollections(userId, packIds) {
  const medias = await prisma.media.findMany({
    where: { userId, packId: { in: packIds } },
    select: { id: true, packId: true, mediaWords: { select: { word: true } } },
  });
  return new Map(
    medias.map((m) => [m.packId, { id: m.id, words: new Set(m.mediaWords.map((w) => w.word.toLowerCase())) }])
  );
}

const countAdded = (pack, collection) =>
  collection ? pack.words.filter((w) => collection.words.has(w.word.toLowerCase())).length : 0;

router.get("/", auth.authenticate(), async (req, res) => {
  try {
    const collections = await getPackCollections(req.user.id, MEDIA_PACKS.map((p) => p.id));
    const packs = MEDIA_PACKS.map((pack) => ({
      id: pack.id,
      title: pack.title,
      kind: pack.kind,
      year: pack.year,
      poster: pack.poster,
      description: pack.description,
      wordCount: pack.words.length,
      addedCount: countAdded(pack, collections.get(pack.id)),
      mediaId: collections.get(pack.id)?.id || null,
    }));
    res.json(Response.successResponse({ packs }));
  } catch (err) {
    const errorResponse = Response.errorResponse(err);
    res.status(errorResponse.code).json(errorResponse);
  }
});

// Paketin tüm kelimeleri; koleksiyonda olanlar işaretli.
router.get("/:id", auth.authenticate(), async (req, res) => {
  try {
    const pack = getMediaPack(req.params.id);
    if (!pack) throw notFound();
    const collection = (await getPackCollections(req.user.id, [pack.id])).get(pack.id);
    res.json(Response.successResponse({
      pack: {
        id: pack.id,
        title: pack.title,
        kind: pack.kind,
        year: pack.year,
        poster: pack.poster,
        description: pack.description,
        words: pack.words.map((w) => ({ ...w, isAdded: Boolean(collection?.words.has(w.word.toLowerCase())) })),
      },
    }));
  } catch (err) {
    const errorResponse = Response.errorResponse(err);
    res.status(errorResponse.code).json(errorResponse);
  }
});

// Seçilen kelimeleri (body.words yoksa tamamını) yapımın koleksiyonuna ekler; koleksiyon
// yoksa oluşturur. Kelimeler günlük tekrara girsin diye kelime listesine de eklenir;
// listede zaten olanlara dokunulmaz. Paket kelimeleri ekleme puanı getirmez (Word.packId).
router.post("/:id/add", auth.authenticate(), async (req, res) => {
  try {
    const userId = req.user.id;
    const pack = getMediaPack(req.params.id);
    if (!pack) throw notFound();

    let selected = pack.words;
    if (Array.isArray(req.body?.words)) {
      const wanted = new Set(req.body.words.filter((w) => typeof w === "string").map((w) => w.toLowerCase()));
      selected = pack.words.filter((w) => wanted.has(w.word.toLowerCase()));
      if (selected.length === 0) {
        throw new CustomError(Enum.HTTPS_CODES.BAD_REQUEST, "Kelime seçilmedi", "Eklemek için en az bir kelime seç.");
      }
    }

    const media = await prisma.media.upsert({
      where: { userId_packId: { userId, packId: pack.id } },
      update: {},
      create: { userId, packId: pack.id, title: pack.title, image: pack.poster },
    });

    const owned = await prisma.word.findMany({
      where: { userId, OR: selected.map((w) => ({ word: { equals: w.word, mode: "insensitive" } })) },
      select: { word: true },
    });
    const ownedSet = new Set(owned.map((row) => row.word.toLowerCase()));

    // Koleksiyon en yeniden eskiye listelenir, tekrar ise en eski tarihliden başlar:
    // iki yerde de paket sırası korunsun diye tarihler milisaniye arayla verilir.
    const base = Date.now();
    const [collection, list] = await prisma.$transaction([
      prisma.mediaWord.createMany({
        data: selected.map((w, index) => ({ ...w, userId, mediaId: media.id, createdAt: new Date(base - index) })),
        skipDuplicates: true,
      }),
      prisma.word.createMany({
        data: selected
          .filter((w) => !ownedSet.has(w.word.toLowerCase()))
          .map((w, index) => {
            const at = new Date(base + index);
            return { ...w, userId, packId: pack.id, createdAt: at, nextReviewAt: at };
          }),
        skipDuplicates: true,
      }),
    ]);

    const activation = list.count ? await checkActivation(userId) : null;

    res.json(Response.successResponse({
      activation,
      mediaId: media.id,
      added: collection.count,
      addedToList: list.count,
      title: collection.count
        ? `${collection.count} kelime ${pack.title} koleksiyonuna eklendi`
        : "Seçtiğin kelimelerin hepsi zaten koleksiyonda",
    }));
  } catch (err) {
    const errorResponse = Response.errorResponse(err);
    res.status(errorResponse.code).json(errorResponse);
  }
});

module.exports = router;
