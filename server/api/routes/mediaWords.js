const express = require('express');
const prisma = require('../lib/prismaClient');
const Enum = require('../config/Enum');
const Response = require('../lib/Response');
const CustomError = require('../lib/Error');
const auth = require('../lib/auth')();
const { parsePagination, sendError } = require('../lib/http');
const { parseWordBody } = require('../lib/wordInput');

const router = express.Router();

const notFound = () =>
  new CustomError(Enum.HTTPS_CODES.NOT_FOUND, 'Bulunamadı', 'Koleksiyon bulunamadı.');

// Koleksiyonun bu kullanıcıya ait olduğunu doğrular.
const assertOwnMedia = async (mediaId, userId) => {
  const media = await prisma.media.findFirst({ where: { id: mediaId, userId }, select: { id: true } });
  if (!media) throw notFound();
};

// GET /mediaWords/:id/words
router.get('/:id/words', auth.authenticate(), async (req, res) => {
  try {
    const userId = req.user.id;
    const mediaId = req.params.id;
    const { page, pageSize, skip } = parsePagination(req.query);

    const [words, total] = await Promise.all([
      prisma.mediaWord.findMany({ where: { mediaId, userId }, skip, take: pageSize, orderBy: { createdAt: 'desc' } }),
      prisma.mediaWord.count({ where: { mediaId, userId } })
    ]);

    const totalPages = Math.ceil(total / pageSize);
    res.json(Response.successResponse({
      words,
      pagination: { total, page, pageSize, totalPages, hasNext: page < totalPages, hasPrev: page > 1 },
    }));
  } catch (err) {
    sendError(res, err);
  }
});

// POST /mediaWords/:id/words
router.post('/:id/words', auth.authenticate(), async (req, res) => {
  try {
    const userId = req.user.id;
    const mediaId = req.params.id;
    const data = parseWordBody(req.body);
    await assertOwnMedia(mediaId, userId);
    const created = await prisma.mediaWord.create({ data: { ...data, userId, mediaId } });
    res.json(Response.successResponse({ word: created }));
  } catch (err) {
    if (err?.code === 'P2002') {
      return sendError(res, new CustomError(Enum.HTTPS_CODES.CONFLICT, 'Kelime zaten var', 'Bu kelime koleksiyonda zaten bulunuyor.'));
    }
    sendError(res, err);
  }
});

// PUT /mediaWords/:id/words/:wordId
router.put('/:id/words/:wordId', auth.authenticate(), async (req, res) => {
  try {
    const userId = req.user.id;
    const mediaId = req.params.id;
    const wordId = req.params.wordId;
    const data = parseWordBody(req.body, { partial: true });
    const updated = await prisma.mediaWord.update({ where: { id: wordId, mediaId, userId }, data });
    res.json(Response.successResponse({ word: updated }));
  } catch (err) {
    sendError(res, err);
  }
});

// DELETE /mediaWords/:id/words/:wordId
router.delete('/:id/words/:wordId', auth.authenticate(), async (req, res) => {
  try {
    const userId = req.user.id;
    const mediaId = req.params.id;
    const wordId = req.params.wordId;
    await prisma.mediaWord.delete({ where: { id: wordId, mediaId, userId } });
    res.json(Response.successResponse({ message: 'deleted' }));
  } catch (err) {
    sendError(res, err);
  }
});

module.exports = router;
