const crypto = require("crypto");
const jwt = require("jwt-simple");
const config = require("../config");
const prisma = require("./prismaClient");

const isProduction = process.env.NODE_ENV === "production";

const cookieOptions = (maxAgeSeconds) => ({
  httpOnly: true,
  secure: isProduction,
  sameSite: "lax",
  maxAge: maxAgeSeconds * 1000,
});

// Mobil uygulama httpOnly çerezlerle çalışmak zorunda değil: "X-Client-Type: mobile"
// başlığı gönderirse token'lar yanıt gövdesinde de döner. Sonraki isteklerde
// "Authorization: Bearer <accessToken>", yenilemede body.refresh_token kullanılır.
const wantsTokensInBody = (req) => (req.get("x-client-type") || "").toLowerCase() === "mobile";

/**
 * Yeni access + refresh token üretir, refresh token'ı saklar ve çerezlere yazar.
 */
async function issueSession(res, userId) {
  const now = Date.now();
  const accessToken = jwt.encode(
    { id: userId, exp: Math.floor(now / 1000) + config.JWT.EXPIRE_TIME },
    config.JWT.SECRET
  );
  // jti: aynı milisaniyede açılan iki oturum aynı token'ı (unique ihlali) üretmesin.
  const refreshToken = jwt.encode({ id: userId, at: now, jti: crypto.randomUUID() }, config.JWT.SECRET);
  const expiresAt = new Date(now + config.JWT.REFRESH_EXPIRE_TIME * 1000);

  await prisma.refreshToken.create({ data: { token: refreshToken, userId, expiresAt } });

  res.cookie("access_token", accessToken, cookieOptions(config.JWT.EXPIRE_TIME));
  res.cookie("refresh_token", refreshToken, cookieOptions(config.JWT.REFRESH_EXPIRE_TIME));

  return { accessToken, refreshToken, accessTokenExpiresIn: config.JWT.EXPIRE_TIME };
}

const clearSessionCookies = (res) => {
  const { maxAge, ...options } = cookieOptions(0);
  res.clearCookie("access_token", options);
  res.clearCookie("refresh_token", options);
};

module.exports = { issueSession, clearSessionCookies, wantsTokensInBody };
