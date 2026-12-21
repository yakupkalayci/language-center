import { api } from "./api";
import { ENDPOINTS } from "./constant";
import { trackEvent, trackActivation } from "../utils/analytics";

export async function getWords(pageIndex, pageSize, search) {
    const tzOffset = new Date().getTimezoneOffset();
    return api('GET', ENDPOINTS.WORDS.GETWORDLIST, { pageIndex, pageSize, tzOffset, ...(search ? { search } : {}) });
}

export async function addWord(data) {
    const url = ENDPOINTS.WORDS.GETWORDLIST;
    const res = await api('POST', url, data);
    trackEvent('word_added', { source: 'list' });
    trackActivation(res.data?.data?.activation);
    return res;
}

export async function updateWord(data, id) {
    const url = ENDPOINTS.WORDS.GETWORDLIST + `/${id}`;
    return api('PUT', url, data);
}

export async function deleteWord(id) {
    const url = ENDPOINTS.WORDS.GETWORDLIST + `/${id}`;
    return api('DELETE', url);
}

export async function getWordByDateType(dateType, pageIndex, pageSize, search) {
    const tzOffset = new Date().getTimezoneOffset();
    return api('GET', ENDPOINTS.WORDS.GETWORDLIST, {
        ...(dateType ? { dateType } : {}),
        pageIndex,
        pageSize,
        tzOffset,
        ...(search ? { search } : {}),
    });
}

export async function getDailyLearningWords() {
    const url = ENDPOINTS.WORDS.GET_DAILY_LEARNING_WORDS;
    return api('GET', url);
}

// remembered: true = "Biliyorum", false = "Tekrar göster"
export async function markWordAsLearned(wordId, remembered = true) {
    const url = ENDPOINTS.WORDS.MARK_WORD_AS_LEARNED.replace(':id', wordId);
    const res = await api('POST', url, { remembered });
    trackEvent(remembered ? 'word_learned' : 'word_forgotten');
    trackActivation(res.data?.data?.activation);
    return res;
}

export async function markWordAsUnlearned(wordId) {
    const url = ENDPOINTS.WORDS.MARK_WORD_AS_UNLEARNED.replace(':id', wordId);
    return api('POST', url);
}

export async function getLearnedWords(pageIndex, pageSize, startDate, endDate, search) {
    return api('GET', ENDPOINTS.WORDS.GET_LEARNED_WORDS, {
        pageIndex,
        pageSize,
        startDate,
        endDate,
        ...(search ? { search } : {}),
    });
}

// Oyunlar için kullanıcının tüm kelimeleri arasından rastgele seçim.
export async function getRandomWords(count) {
    return api('GET', ENDPOINTS.WORDS.GET_RANDOM_WORDS, { count });
}
