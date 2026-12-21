import type { DailyCount } from '@/types/api';

export type RangeDays = 7 | 30 | 90;

export type LearnedRange = { from: Date; to: Date; fromKey: string; toKey: string };

const pad = (n: number) => String(n).padStart(2, '0');

// Yerel takvim günü (YYYY-MM-DD). Sunucu günleri UTC'ye göre grupluyor (DATE("learnedAt")) ve
// "2026-12-20T00:00:00.000Z" gibi döner; ilk 10 karakteri bu anahtarla eşleştiririz. Gece
// yarısına yakın öğrenilenler UTC farkı kadar bir önceki güne yazılabilir (web'de de böyle).
export const dayKey = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

// Bugün dahil son `days` gün: başlangıç yerel gece yarısı, bitiş şu an.
export function rangeForDays(days: RangeDays, now = new Date()): LearnedRange {
  const from = new Date(now);
  from.setHours(0, 0, 0, 0);
  from.setDate(from.getDate() - (days - 1));
  return { from, to: now, fromKey: dayKey(from), toKey: dayKey(now) };
}

export type SeriesPoint = { key: string; label: string; count: number };

// Sunucu yalnızca kelime öğrenilen günleri döner; grafikte boş günler de 0 olarak görünsün.
export function buildDailySeries(counts: DailyCount[], from: Date, to: Date): SeriesPoint[] {
  const byDay = new Map<string, number>();
  for (const { date, count } of counts) {
    const key = date.slice(0, 10);
    byDay.set(key, (byDay.get(key) ?? 0) + count);
  }

  const points: SeriesPoint[] = [];
  const day = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const endKey = dayKey(to);
  // Tarih yerel günlerle ilerler (setDate yaz saati geçişlerinde de doğru gün sayar).
  for (let guard = 0; guard < 400; guard++) {
    const key = dayKey(day);
    points.push({
      key,
      label: day.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }),
      count: byDay.get(key) ?? 0,
    });
    if (key === endKey) break;
    day.setDate(day.getDate() + 1);
  }
  return points;
}

export const seriesTotal = (points: SeriesPoint[]) => points.reduce((sum, p) => sum + p.count, 0);
