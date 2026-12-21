import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
} from '@tanstack/react-query';

import type { LeaderboardPeriod, LearnedWordsPage, Word, WordPage } from '@/types/api';

import { getRandomWords } from './games';
import { getLeaderboard } from './leaderboard';
import {
  addWord,
  deleteWord,
  getDailyReview,
  getLearnedWords,
  getWords,
  markReviewed,
  markUnlearned,
  updateWord,
  type DateType,
  type WordInput,
} from './words';

export const WORD_PAGE_SIZE = 20;

// Sorgu anahtarları tek yerde: kelime eklenince/silinince ['words'] altındaki her şey
// (listeler, panel önizlemeleri, günlük tekrar) geçersiz kılınır.
export const queryKeys = {
  words: ['words'] as const,
  dailyReview: ['words', 'daily-review'] as const,
  wordPreview: (dateType: DateType, pageSize: number) => ['words', 'preview', dateType, pageSize] as const,
  wordList: (dateType: DateType, search: string) => ['words', 'list', dateType, search] as const,
  // Tarihler gün anahtarı olarak (YYYY-MM-DD); aynı aralık aynı önbelleği kullanır.
  learnedWords: (fromKey: string, toKey: string, search: string) =>
    ['words', 'learned', fromKey, toKey, search] as const,
  // ['words'] altında: kelime eklenince/silinince oyun ekranları yeni sayıyı görür.
  wordTotal: ['words', 'total'] as const,
  leaderboard: (period: LeaderboardPeriod) => ['leaderboard', period] as const,
};

// fresh: önbellek taze olsa da açılışta yeniden çek (tekrar ekranı güncel listeyle başlasın).
export function useDailyReview({ fresh = false } = {}) {
  return useQuery({
    queryKey: queryKeys.dailyReview,
    queryFn: getDailyReview,
    ...(fresh ? { refetchOnMount: 'always' as const } : {}),
  });
}

export function useWordPreview(dateType: DateType, pageSize = 5) {
  return useQuery({
    queryKey: queryKeys.wordPreview(dateType, pageSize),
    queryFn: () => getWords({ dateType, page: 1, pageSize }),
  });
}

// Web'deki sayfa düğmeleri yerine mobilde sonsuz kaydırma: sona yaklaşınca sonraki sayfa.
export function useWordList(dateType: DateType, search: string) {
  return useInfiniteQuery({
    queryKey: queryKeys.wordList(dateType, search),
    queryFn: ({ pageParam }) => getWords({ dateType, page: pageParam, pageSize: WORD_PAGE_SIZE, search }),
    initialPageParam: 1,
    getNextPageParam: (last: WordPage) => (last.pagination.hasNext ? last.pagination.page + 1 : undefined),
  });
}

export function useLearnedWords(range: { from: Date; to: Date; fromKey: string; toKey: string }, search: string) {
  return useInfiniteQuery({
    queryKey: queryKeys.learnedWords(range.fromKey, range.toKey, search),
    queryFn: ({ pageParam }) =>
      getLearnedWords({ from: range.from, to: range.to, page: pageParam, pageSize: WORD_PAGE_SIZE, search }),
    initialPageParam: 1,
    getNextPageParam: (last: LearnedWordsPage) => (last.pagination.hasNext ? last.pagination.page + 1 : undefined),
    // Arama/aralık değişirken grafik ve liste boşalıp yeniden dolmasın.
    placeholderData: keepPreviousData,
  });
}

// Toplam kelime sayısı (web'deki gibi tek kelimelik hafif istekle): oyun açılabilir mi?
export function useWordTotal() {
  return useQuery({ queryKey: queryKeys.wordTotal, queryFn: async () => (await getRandomWords(1)).total });
}

export function useLeaderboard(period: LeaderboardPeriod = 'week') {
  return useQuery({ queryKey: queryKeys.leaderboard(period), queryFn: () => getLeaderboard(period) });
}

// Önbellekteki listelerden kelimeyi bulur (düzenleme formu listeden açılır).
export function findCachedWord(queryClient: ReturnType<typeof useQueryClient>, id: string): Word | undefined {
  for (const [, data] of queryClient.getQueriesData<InfiniteData<WordPage> | WordPage>({ queryKey: queryKeys.words })) {
    if (!data) continue;
    const pages = 'pages' in data ? data.pages : [data];
    for (const page of pages) {
      const found = page.words?.find((w) => w.id === id);
      if (found) return found;
    }
  }
  return undefined;
}

export function useInvalidateWords() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.words }),
      // Kelime eklemek sıralama puanını etkiler.
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] }),
    ]);
}

export function useSaveWord() {
  const invalidate = useInvalidateWords();
  return useMutation({
    mutationFn: ({ id, input }: { id?: string; input: WordInput }) => (id ? updateWord(id, input) : addWord(input)),
    onSuccess: invalidate,
  });
}

export function useDeleteWord() {
  const invalidate = useInvalidateWords();
  return useMutation({ mutationFn: deleteWord, onSuccess: invalidate });
}

// Önbelleği cevap başına yenilemez: oturum sürerken tekrar listesi yerinden oynamasın.
// Ekran oturum bitince ya da kapanırken useInvalidateWords ile yeniler.
export function useMarkReviewed() {
  return useMutation({
    mutationFn: ({ id, remembered }: { id: string; remembered: boolean }) => markReviewed(id, remembered),
  });
}

export function useMarkUnlearned() {
  const invalidate = useInvalidateWords();
  return useMutation({ mutationFn: markUnlearned, onSuccess: invalidate });
}
