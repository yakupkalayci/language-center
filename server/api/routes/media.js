const express = require('express');
const prisma = require('../lib/prismaClient');
const Enum = require('../config/Enum');
const Response = require('../lib/Response');
const CustomError = require('../lib/Error');
const auth = require('../lib/auth')();
const { sendError } = require('../lib/http');

const router = express.Router();

const TITLE_MAX_LENGTH = 200;
const IMAGE_MAX_LENGTH = 2000;

const notFound = () => new CustomError(Enum.HTTPS_CODES.NOT_FOUND, 'Bulunamadı', 'Koleksiyon bulunamadı.');

// Yalnızca title ve image yazılabilir; userId / packId istemciden alınmaz.
const parseMediaBody = (body, { partial = false } = {}) => {
  const data = {};
  const { title, image } = body || {};

  if (title !== undefined || !partial) {
    if (typeof title !== 'string' || !title.trim() || title.trim().length > TITLE_MAX_LENGTH) {
      throw new CustomError(Enum.HTTPS_CODES.BAD_REQUEST, 'Hatalı istek', 'Geçerli bir başlık giriniz.');
    }
    data.title = title.trim();
  }

  if (image !== undefined) {
    if (image !== null && (typeof image !== 'string' || image.length > IMAGE_MAX_LENGTH)) {
      throw new CustomError(Enum.HTTPS_CODES.BAD_REQUEST, 'Hatalı istek', 'Geçersiz görsel adresi.');
    }
    data.image = image ? image.trim() : null;
  }

  return data;
};

router.get('/', auth.authenticate(), async (req, res) => {
  try {
    const userId = req.user.id;
    const items = await prisma.media.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
    res.json(Response.successResponse({ medias: items }));
  } catch (err) {
    sendError(res, err);
  }
});

router.post('/', auth.authenticate(), async (req, res) => {
  try {
    const userId = req.user.id;
    const data = parseMediaBody(req.body);
    const created = await prisma.media.create({ data: { image: null, ...data, userId } });
    res.json(Response.successResponse({ media: created }));
  } catch (err) {
    sendError(res, err);
  }
});

router.put('/:id', auth.authenticate(), async (req, res) => {
  try {
    const userId = req.user.id;
    const mediaId = req.params.id;
    const data = parseMediaBody(req.body, { partial: true });
    // where'de userId: kullanıcı yalnızca kendi koleksiyonunu güncelleyebilir.
    const updated = await prisma.media.update({ where: { id: mediaId, userId }, data });
    res.json(Response.successResponse({ media: updated }));
  } catch (err) {
    sendError(res, err);
  }
});

router.get('/:id', auth.authenticate(), async (req, res) => {
  try {
    const userId = req.user.id;
    const id = req.params.id;
    const media = await prisma.media.findFirst({ where: { id, userId } });
    if (!media) throw notFound();
    res.json(Response.successResponse({ media }));
  } catch (err) {
    sendError(res, err);
  }
});

router.delete('/:id', auth.authenticate(), async (req, res) => {
  try {
    const userId = req.user.id;
    const mediaId = req.params.id;
    await prisma.media.delete({ where: { id: mediaId, userId } });
    res.json(Response.successResponse({ message: 'deleted' }));
  } catch (err) {
    sendError(res, err);
  }
});

module.exports = router;
