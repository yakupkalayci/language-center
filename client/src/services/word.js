import { api } from "./api";
import { ENDPOINTS } from "./constant";

export async function getWords(pageIndex, pageSize, search) {
    const tzOffset = new Date().getTimezoneOffset();
    return api('GET', ENDPOINTS.WORDS.GETWORDLIST, { pageIndex, pageSize, tzOffset, ...(search ? { search } : {}) });
}

export async function addWord(data) {
    const url = ENDPOINTS.WORDS.GETWORDLIST;
    return api('POST', url, data);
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

export async function markWordAsLearned(wordId) {
    const url = ENDPOINTS.WORDS.MARK_WORD_AS_LEARNED.replace(':id', wordId);
    return api('POST', url);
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