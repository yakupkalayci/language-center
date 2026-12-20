export const ENDPOINTS = {
    AUTH: {
        LOGIN: "/users/login",
        REGISTER: "/users/register",
        DELETE_ACCOUNT: "/users/delete",
        UPDATE_PROFILE: "/users/update-profile",
        CHANGE_PASSWORD: "/users/update-password",
        REFRESH_TOKEN: "/users/refresh",
        LOGOUT: "/users/logout",
        UPDATE_SETTINGS: "/users/update-settings"
    },
    WORDS: {
        GETWORDLIST: "/words",
        GET_DAILY_LEARNING_WORDS: "/words/daily-learning",
        GET_RANDOM_WORDS: "/words/random",
        MARK_WORD_AS_LEARNED: "/words/daily-learning/:id/mark-learned",
        GET_LEARNED_WORDS: "/words/learned",
        MARK_WORD_AS_UNLEARNED: "/words/:id/mark-unlearned",
    },
    LEADERBOARD: {
        GET: "/leaderboard"
    },
    MEDIA_PACKS: {
        LIST: "/mediaPacks",
        DETAIL: "/mediaPacks/:id",
        ADD: "/mediaPacks/:id/add"
    },
    PACKS: {
        LIST: "/packs",
        DETAIL: "/packs/:id",
        ADD: "/packs/:id/add"
    },
    CONTACT: {
        SUBMIT_CONTACT_FORM: "/contact"
    }
}