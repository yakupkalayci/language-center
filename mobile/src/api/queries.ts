import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
} from '@tanstack/react-query';

import type { LeaderboardPeriod, LearnedWordsPage, MediaWord, MediaWordPage, Word, WordPage } from '@/types/api';

import { getRandomWords } from './games';
import { getLeaderboard } from './leaderboard';
import {
  addMediaWord,
  createMedia,
  deleteMedia,
  deleteMediaWord,
  getMedia,
  getMediaList,
  getMediaWords,
  updateMedia,
  updateMediaWord,
  type MediaInput,
} from './media';
import { addPack, getMediaPacks, getPack, getWordPacks, type PackKind } from './packs';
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
  // Paketlerin "listende" sayıları kelime eklenince değişir; ayrıca geçersiz kılınır.
  wordPacks: ['packs', 'word'] as const,
  mediaPacks: ['packs', 'media'] as const,
  pack: (kind: PackKind, id: string) => ['packs', kind, id] as const,
  mediaList: ['media'] as const,
  media: (id: string) => ['media', id] as const,
  mediaWords: (id: string) => ['media', id, 'words'] as const,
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

// --- Hazır paketler ----------------------------------------------------------

export function useWordPacks() {
  return useQuery({ queryKey: queryKeys.wordPacks, queryFn: getWordPacks });
}

export function useMediaPacks() {
  return useQuery({ queryKey: queryKeys.mediaPacks, queryFn: getMediaPacks });
}

export function usePack(kind: PackKind, id: string) {
  return useQuery({ queryKey: queryKeys.pack(kind, id), queryFn: () => getPack(kind, id) });
}

// Paket kelimeleri listeye (ve medya paketinde koleksiyona) eklenir: hepsini yenile.
export function useAddPack() {
  const queryClient = useQueryClient();
  const invalidateWords = useInvalidateWords();
  return useMutation({
    mutationFn: ({ kind, id, words }: { kind: PackKind; id: string; words?: string[] }) => addPack(kind, id, words),
    onSuccess: () =>
      Promise.all([
        invalidateWords(),
        queryClient.invalidateQueries({ queryKey: ['packs'] }),
        queryClient.invalidateQueries({ queryKey: queryKeys.mediaList }),
      ]),
  });
}

// --- Film & dizi koleksiyonları ----------------------------------------------

export function useMediaList() {
  return useQuery({ queryKey: queryKeys.mediaList, queryFn: getMediaList });
}

export function useMedia(id: string) {
  return useQuery({ queryKey: queryKeys.media(id), queryFn: () => getMedia(id) });
}

export function useMediaWords(id: string) {
  return useInfiniteQuery({
    queryKey: queryKeys.mediaWords(id),
    queryFn: ({ pageParam }) => getMediaWords(id, pageParam, WORD_PAGE_SIZE),
    initialPageParam: 1,
    getNextPageParam: (last: MediaWordPage) => (last.pagination.hasNext ? last.pagination.page + 1 : undefined),
  });
}

export function useSaveMedia() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id?: string; input: MediaInput }) => (id ? updateMedia(id, input) : createMedia(input)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.mediaList }),
  });
}

export function useDeleteMedia() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteMedia,
    // Paket koleksiyonu silinince paketin "eklendi" sayısı da sıfırlanır.
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.mediaList }),
        queryClient.invalidateQueries({ queryKey: queryKeys.mediaPacks }),
      ]),
  });
}

export function useSaveMediaWord(mediaId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id?: string; input: WordInput }) =>
      id ? updateMediaWord(mediaId, id, input) : addMediaWord(mediaId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.mediaWords(mediaId) }),
  });
}

export function useDeleteMediaWord(mediaId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteMediaWord(mediaId, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.mediaWords(mediaId) }),
  });
}

export function findCachedMediaWord(
  queryClient: ReturnType<typeof useQueryClient>,
  mediaId: string,
  id: string,
): MediaWord | undefined {
  const data = queryClient.getQueryData<InfiniteData<MediaWordPage>>(queryKeys.mediaWords(mediaId));
  return data?.pages.flatMap((page) => page.words).find((word) => word.id === id);
}
