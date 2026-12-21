import { useQuery } from '@tanstack/react-query';

import type { LeaderboardPeriod } from '@/types/api';

import { getLeaderboard } from './leaderboard';
import { getDailyReview, getWords, type DateType } from './words';

// Sorgu anahtarları tek yerde: kelime eklenince/silinince ['words'] geçersiz kılınır.
export const queryKeys = {
  dailyReview: ['words', 'daily-review'] as const,
  words: (dateType: DateType, page: number, pageSize: number) => ['words', 'list', dateType, page, pageSize] as const,
  leaderboard: (period: LeaderboardPeriod) => ['leaderboard', period] as const,
};

export function useDailyReview() {
  return useQuery({ queryKey: queryKeys.dailyReview, queryFn: getDailyReview });
}

export function useWordPreview(dateType: DateType, pageSize = 5) {
  return useQuery({
    queryKey: queryKeys.words(dateType, 1, pageSize),
    queryFn: () => getWords({ dateType, page: 1, pageSize }),
  });
}

export function useLeaderboard(period: LeaderboardPeriod = 'week') {
  return useQuery({ queryKey: queryKeys.leaderboard(period), queryFn: () => getLeaderboard(period) });
}
