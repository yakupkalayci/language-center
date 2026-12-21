import type { DailyReview, LearnedWordsPage, SuccessResponse, Word, WordPage } from '@/types/api';

import { api } from './client';

// Web'deki dateType filtresi: gün / hafta / ay; boş bırakılırsa tüm kelimeler.
export type DateType = 'day' | 'week' | 'month' | '';

// Sunucu "bugün"ü kullanıcının saat dilimine göre hesaplıyor (web ile aynı).
const tzOffset = () => new Date().getTimezoneOffset();

export async function getWords(params: { dateType?: DateType; page?: number; pageSize?: number; search?: string }) {
  const { dateType, page = 1, pageSize = 20, search } = params;
  const res = await api.get<SuccessResponse<WordPage>>('/words', {
    params: {
      ...(dateType ? { dateType } : {}),
      pageIndex: page,
      pageSize,
      tzOffset: tzOffset(),
      ...(search ? { search } : {}),
    },
  });
  return res.data.data;
}

// Bugün tekrar zamanı gelen kelimeler ve günlük ilerleme.
export async function getDailyReview(): Promise<DailyReview> {
  const res = await api.get<SuccessResponse<DailyReview>>('/words/daily-learning');
  const { words, stats } = res.data.data;
  return { words: words ?? [], stats: stats ?? null };
}

// Sunucunun kabul ettiği alanlar (server/api/lib/wordInput.js); tür, kelime ve anlam zorunlu.
export type WordInput = {
  word: string;
  type: string;
  description: string;
  examples: string;
  synonyms: string;
  extraNotes: string;
};

export async function addWord(input: WordInput) {
  const res = await api.post<SuccessResponse<{ word: Word }>>('/words', input);
  return res.data.data.word;
}

export async function updateWord(id: string, input: WordInput) {
  const res = await api.put<SuccessResponse<{ updatedWord: Word }>>(`/words/${id}`, input);
  return res.data.data.updatedWord;
}

export async function deleteWord(id: string) {
  await api.delete(`/words/${id}`);
}

// Günlük tekrar cevabı: remembered=true "Biliyorum", false "Tekrar göster" (web ile aynı).
export async function markReviewed(id: string, remembered: boolean) {
  await api.post(`/words/daily-learning/${id}/mark-learned`, { remembered });
}

export async function getLearnedWords(params: {
  from: Date;
  to: Date;
  page?: number;
  pageSize?: number;
  search?: string;
}): Promise<LearnedWordsPage> {
  const { from, to, page = 1, pageSize = 20, search } = params;
  const res = await api.get<SuccessResponse<LearnedWordsPage>>('/words/learned', {
    params: {
      pageIndex: page,
      pageSize,
      startDate: from.toISOString(),
      endDate: to.toISOString(),
      ...(search ? { search } : {}),
    },
  });
  return res.data.data;
}

// Kelime öğrenilenlerden çıkar ve hemen yeniden tekrara girer.
export async function markUnlearned(wordId: string) {
  await api.post(`/words/${wordId}/mark-unlearned`);
}
