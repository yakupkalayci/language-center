const passport = require("passport");
const { ExtractJwt, Strategy } = require("passport-jwt");
const config = require("../config");
const prisma = require('./prismaClient');
const Enum = require("../config/Enum");

module.exports = function () {
    const cookieExtractor = function(req) {
        let token = null;
        if (req && req.cookies && req.cookies.access_token) {
            token = req.cookies.access_token;
        }
        return token || ExtractJwt.fromAuthHeaderAsBearerToken()(req);
    };

    let strategy = new Strategy(
        {
            secretOrKey: config.JWT.SECRET,
            jwtFromRequest: cookieExtractor,
        },
        async (payload, done) => {
            try {
                const user = await prisma.user.findUnique({
                    where: {
                        id: payload.id,
                    },
                });

                if (user) {
                    done(null, user);
                } else {
                    done(null, false);
                }
            } catch (err) {
                done(err, null);
            }
        }
    );

    passport.use(strategy);

    return {
        initialize: function () {
            return passport.initialize();
        },
        authenticate: function () {
            return passport.authenticate("jwt", { session: false });
        },
        // authenticate()'ten sonra kullanılır: yalnızca ADMIN rolündeki kullanıcıları geçirir.
        requireAdmin: function () {
            return function (req, res, next) {
                if (req.user && Array.isArray(req.user.role) && req.user.role.includes(Enum.ROLES.ADMIN)) {
                    return next();
                }
                return res.status(Enum.HTTPS_CODES.FORBIDDEN).json({
                    status: 'error',
                    code: Enum.HTTPS_CODES.FORBIDDEN,
                    error: { title: 'Yetkisiz', description: 'Bu işlem için yönetici yetkisi gerekiyor.' },
                });
            };
        },
    };
};
