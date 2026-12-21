import type { DailyReview, SuccessResponse, WordPage } from '@/types/api';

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
