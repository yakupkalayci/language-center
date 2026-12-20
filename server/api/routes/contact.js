const express = require('express');
const prisma = require('../lib/prismaClient');
const rateLimit = require('express-rate-limit');
const Response = require('../lib/Response');
const { sendError } = require('../lib/http');
const { validate } = require("../middlewares/validate");
const { contactSchema } = require("../validators/contact.validator");


const router = express.Router();

const limiter = (max) => {
    return rateLimit({
        windowMs: 15 * 60 * 1000,
        max: max ?? 100,
        standardHeaders: true,
        legacyHeaders: false,
        message: {
            status: "error",
            code: 429,
            error: { title: "Çok fazla istek", description: "Lütfen biraz sonra tekrar deneyin." },
        },
    });
};

router.post("/", limiter(10), validate(contactSchema), async (req, res) => {
    try {
        const contact = await prisma.contactMessage.create({
            data: req.body
        });
        res.json(Response.successResponse({ contact }));
    } catch (error) {
        sendError(res, error);
    }
});

module.exports = router;