import type { DailyReviewStats } from '@/types/api';

export type ReviewResult = { remembered: number; forgotten: number };

type Message = { emoji: string; title: string; text: string };

// Web'deki DailyWordsModal'ın boş durumları, aynı öncelik sırasıyla.
export function emptyReviewMessage(stats: DailyReviewStats | null): Message {
  if (!stats?.totalWords) {
    return {
      emoji: '📝',
      title: 'Henüz kelimen yok',
      text: 'İlk kelimeni ekle ya da Kelime paketleri sayfasından hazır bir paket seç.',
    };
  }
  if (stats.reviewedToday > 0) {
    return {
      emoji: '🎉',
      title: 'Bugünkü tekrarını tamamladın',
      text: 'Yarın yeni kelimeler ve tekrar zamanı gelenler seni bekliyor olacak.',
    };
  }
  return {
    emoji: '✅',
    title: 'Bugün tekrar edecek kelimen yok',
    text: 'Kelimelerin bir sonraki tekrar günü gelince burada olacak. Bu arada yeni kelimeler ekleyebilirsin.',
  };
}

export function finishedMessage(result: ReviewResult): Message {
  const forgotten = result.forgotten ? `, ${result.forgotten} kelime yarın yeniden gelecek` : '';
  return {
    emoji: '🎉',
    title: 'Bugünkü tekrarını tamamladın',
    text: `${result.remembered} kelimeyi biliyordun${forgotten}. Bildiklerin giderek daha seyrek tekrar edilecek.`,
  };
}

export function addAnswer(result: ReviewResult, remembered: boolean): ReviewResult {
  return remembered
    ? { ...result, remembered: result.remembered + 1 }
    : { ...result, forgotten: result.forgotten + 1 };
}
