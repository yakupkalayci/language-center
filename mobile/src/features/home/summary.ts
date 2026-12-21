import type { DailyReviewStats, Leaderboard } from '@/types/api';

// Web'deki DashboardPage ve RankTeaser metinlerinin birebir karşılığı.

export function getGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 6) return 'İyi geceler';
  if (hour < 12) return 'Günaydın';
  if (hour < 18) return 'İyi günler';
  return 'İyi akşamlar';
}

export function formatToday(date = new Date()) {
  const text = date.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' });
  return text.charAt(0).toLocaleUpperCase('tr-TR') + text.slice(1);
}

export type ReviewSummary = {
  title: string;
  description: string;
  // Kartın ana düğmesi: bekleyen tekrar varsa "Tekrara başla", hiç kelime yoksa "Hazır paket seç".
  action: 'review' | 'packs' | null;
};

export function getReviewSummary(input: {
  isLoading: boolean;
  pendingCount: number;
  stats: DailyReviewStats | null | undefined;
}): ReviewSummary {
  const { isLoading, pendingCount, stats } = input;
  const hasPending = pendingCount > 0;
  const doneToday = !hasPending && (stats?.reviewedToday ?? 0) > 0;
  const hasNoWords = !!stats && !stats.totalWords;

  if (isLoading && !hasPending) {
    return {
      title: 'Bugünün kelimeleri hazırlanıyor',
      description: 'Birkaç dakikalık tekrarla kelimeleri kalıcı hafızana taşı.',
      action: null,
    };
  }
  if (hasPending) {
    return {
      title: `${pendingCount} kelime seni bekliyor`,
      description: 'Birkaç dakikalık tekrarla kelimeleri kalıcı hafızana taşı.',
      action: 'review',
    };
  }
  if (doneToday) {
    return {
      title: 'Bugünkü tekrarını tamamladın 🎉',
      description: 'Yarın yeni kelimeler ve tekrar zamanı gelenler seni bekliyor.',
      action: null,
    };
  }
  if (hasNoWords) {
    return {
      title: 'İlk kelimeni ekle',
      description: 'Hazır bir paketle hemen başla ya da karşılaştığın kelimeleri kendin ekle.',
      action: 'packs',
    };
  }
  return {
    title: 'Bugün tekrar edecek kelimen yok',
    description: 'Yeni kelimeler ekle, bir sonraki tekrarında karşına çıksın.',
    action: null,
  };
}

export function getRankSummary(data: Leaderboard | undefined, isLoading: boolean) {
  if (isLoading || !data) {
    return { title: 'Sıralamaya göz at', subtitle: 'En düzenli çalışanları gör.' };
  }
  const me = data.me;
  if (me?.rank != null) {
    return {
      title: `Bu hafta ${me.rank}. sıradasın`,
      subtitle: `${me.score} puan · ${data.totalParticipants} kişi arasında`,
    };
  }
  const leader = data.entries[0];
  return {
    title: 'Bu hafta henüz sıralamada değilsin',
    subtitle: leader ? `Lider ${leader.score} puanla ${leader.name}` : 'İlk puanı sen al.',
  };
}
