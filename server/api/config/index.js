module.exports = {
    JWT: {
        SECRET: process.env.JWT_SECRET,
        EXPIRE_TIME: !isNaN(parseInt(process.env.TOKEN_EXPIRE_TIME))
            ? parseInt(process.env.TOKEN_EXPIRE_TIME)
            : 15 * 60, // default access token: 15 minutes
        REFRESH_EXPIRE_TIME: !isNaN(parseInt(process.env.REFRESH_TOKEN_EXPIRE_TIME))
            ? parseInt(process.env.REFRESH_TOKEN_EXPIRE_TIME)
            : 7 * 24 * 60 * 60, // default refresh token: 7 days
    },
    GOOGLE: {
        // Kabul edilen OAuth istemci kimlikleri (web, gerekirse iOS). Boşsa Google ile giriş kapalıdır.
        CLIENT_IDS: (process.env.GOOGLE_CLIENT_IDS || "")
            .split(",")
            .map((id) => id.trim())
            .filter(Boolean),
    },
    SECURITY: {
        BCRYPT_SALT_ROUNDS: !isNaN(parseInt(process.env.BCRYPT_SALT_ROUNDS))
            ? parseInt(process.env.BCRYPT_SALT_ROUNDS)
            : 10,
    },
};