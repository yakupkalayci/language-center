const express = require("express");
const bcrypt = require("bcrypt");
const prisma = require('../lib/prismaClient');
const { Role } = require('@prisma/client');
const Enum = require("../config/Enum");
const rateLimit = require("express-rate-limit");
const Response = require("../lib/Response");
const CustomError = require("../lib/Error");
const auth = require("../lib/auth")();
const { parsePagination, sendError } = require("../lib/http");
const { issueSession, clearSessionCookies, wantsTokensInBody } = require("../lib/session");

const router = express.Router();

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

// Giriş yapmış VE admin rolündeki kullanıcılar.
const adminOnly = [auth.authenticate(), auth.requireAdmin()];

const paginationMeta = (total, page, pageSize) => {
    const totalPages = Math.ceil(total / pageSize);
    return { total, page, pageSize, totalPages, hasNext: page < totalPages, hasPrev: page > 1 };
};

router.get("/", (req, res) => {
    res.status(200).json({
        success: true,
    });
});

router.post("/login", limiter(10), async (req, res) => {
    try {
        const { email, password } = req.body || {};
        const invalid = () => new CustomError(
            Enum.HTTPS_CODES.BAD_REQUEST,
            "Hatalı istek",
            "Eposta veya parola hatalı."
        );

        if (typeof email !== "string" || !email || typeof password !== "string" || !password) {
            throw invalid();
        }

        const user = await prisma.user.findUnique({ where: { email } });

        // Google ile açılan hesapların şifresi olmayabilir.
        if (!user || !user.password || !user.role.includes(Enum.ROLES.ADMIN)) {
            throw invalid();
        }

        const isCorrectPassword = await bcrypt.compare(password, user.password);
        if (!isCorrectPassword) {
            throw invalid();
        }

        const { password: _, ...userData } = user;
        const tokens = await issueSession(res, user.id);

        // Token'lar httpOnly çerezde; gövdede yalnızca mobil istemciye döner.
        res.json({ status: "success", userData, ...(wantsTokensInBody(req) ? tokens : {}) });
    } catch (err) {
        sendError(res, err);
    }
});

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

router.get('/me', adminOnly, async (req, res) => {
    try {
        const { password, ...userData } = req.user;
        res.json(Response.successResponse({ authenticated: true, user: userData }));
    } catch (err) {
        sendError(res, err);
    }
});

router.get("/users", adminOnly, async (req, res) => {
    try {
        const { page, pageSize, skip } = parsePagination(req.query);

        const [users, total] = await Promise.all([
            prisma.user.findMany({
                skip,
                take: pageSize,
                orderBy: { createdAt: 'desc' },
                omit: { password: true },
            }),
            prisma.user.count()
        ]);

        res.json(Response.successResponse({ users, pagination: paginationMeta(total, page, pageSize) }));
    } catch (err) {
        sendError(res, err);
    }
});

// Not: Dashboard proxy'si GET kullandığı için GET de korunuyor; yeni istemciler DELETE kullanmalı.
const deleteUser = async (req, res) => {
    try {
        const userId = req.params.userId;

        if (userId === req.user.id) {
            throw new CustomError(Enum.HTTPS_CODES.BAD_REQUEST, "Hatalı istek", "Kendi hesabınızı buradan silemezsiniz.");
        }

        await prisma.user.delete({ where: { id: userId } });

        res.json(Response.successResponse());
    } catch (err) {
        sendError(res, err);
    }
};
router.get("/users/delete-user/:userId", adminOnly, deleteUser);
router.delete("/users/:userId", adminOnly, deleteUser);

router.put("/users/toggle-admin-role/:userId", adminOnly, async (req, res) => {
    try {
        const userId = req.params.userId;

        if (userId === req.user.id) {
            throw new CustomError(Enum.HTTPS_CODES.BAD_REQUEST, "Hatalı istek", "Kendi yönetici yetkinizi kaldıramazsınız.");
        }

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { role: true }
        });

        if (!user) {
            throw new CustomError(Enum.HTTPS_CODES.NOT_FOUND, "Bulunamadı", "Kullanıcı bulunamadı.");
        }

        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: {
                role: user.role.includes(Role.ADMIN) ? [Role.USER] : [Role.USER, Role.ADMIN]
            },
            omit: { password: true },
        });

        res.json(Response.successResponse(updatedUser));
    } catch (err) {
        sendError(res, err);
    }
});

router.get("/feedbacks", adminOnly, async (req, res) => {
    try {
        const { page, pageSize, skip } = parsePagination(req.query);

        const [feedbacks, total] = await Promise.all([
            prisma.contactMessage.findMany({
                skip,
                take: pageSize,
                orderBy: { createdAt: 'desc' },
            }),
            prisma.contactMessage.count()
        ]);

        res.json(Response.successResponse({ feedbacks, pagination: paginationMeta(total, page, pageSize) }));
    } catch (err) {
        sendError(res, err);
    }
});

module.exports = router;
