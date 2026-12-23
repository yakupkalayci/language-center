const { OAuth2Client } = require("google-auth-library");
const Enum = require("../config/Enum");
const CustomError = require("./Error");
const config = require("../config");

const client = new OAuth2Client();

/**
 * Google ID token'ını (web ve mobilden gelir) doğrular: imza, süre, veren ve hedef
 * (aud, GOOGLE_CLIENT_IDS içinde olmalı). Geçerliyse kullanıcı bilgilerini döner.
 */
async function verifyGoogleCredential(credential) {
  const audience = config.GOOGLE.CLIENT_IDS;
  if (audience.length === 0) {
    throw new CustomError(
      Enum.HTTPS_CODES.SERVICE_UNAVAILABLE,
      "Kullanılamıyor",
      "Google ile giriş şu anda kullanılamıyor."
    );
  }

  let payload;
  try {
    const ticket = await client.verifyIdToken({ idToken: credential, audience });
    payload = ticket.getPayload();
  } catch (err) {
    console.warn("Google credential rejected:", err.message?.split("\n")[0].slice(0, 120));
    throw new CustomError(
      Enum.HTTPS_CODES.UNAUTHORIZED,
      "Google ile giriş başarısız",
      "Google oturumun doğrulanamadı. Lütfen tekrar dene."
    );
  }

  if (!payload?.sub || !payload.email || payload.email_verified !== true) {
    throw new CustomError(
      Enum.HTTPS_CODES.UNAUTHORIZED,
      "Google ile giriş başarısız",
      "Google hesabının e-posta adresi doğrulanmamış."
    );
  }

  return {
    googleId: payload.sub,
    email: payload.email,
    firstName: payload.given_name || payload.name || payload.email.split("@")[0],
    lastName: payload.family_name || "",
  };
}

module.exports = { verifyGoogleCredential };
