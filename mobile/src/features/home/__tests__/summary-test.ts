import type { Leaderboard } from '@/types/api';

import { getGreeting, getRankSummary, getReviewSummary } from '../summary';

const stats = (over: Partial<{ dailyGoal: number; reviewedToday: number; totalWords: number }> = {}) => ({
  dailyGoal: 5,
  reviewedToday: 0,
  totalWords: 10,
  ...over,
});

describe('getGreeting', () => {
  it.each([
    [3, 'İyi geceler'],
    [9, 'Günaydın'],
    [14, 'İyi günler'],
    [21, 'İyi akşamlar'],
  ])('%i:00 → %s', (hour, text) => {
    expect(getGreeting(new Date(2026, 11, 21, hour))).toBe(text);
  });
});

describe('getReviewSummary', () => {
  it('shows the pending count and offers the review', () => {
    expect(getReviewSummary({ isLoading: false, pendingCount: 5, stats: stats() })).toMatchObject({
      title: '5 kelime seni bekliyor',
      action: 'review',
    });
  });

  it('keeps showing pending words while refetching', () => {
    expect(getReviewSummary({ isLoading: true, pendingCount: 2, stats: stats() }).action).toBe('review');
  });

  it('shows the loading text before the first response', () => {
    expect(getReviewSummary({ isLoading: true, pendingCount: 0, stats: undefined })).toMatchObject({
      title: 'Bugünün kelimeleri hazırlanıyor',
      action: null,
    });
  });

  it('celebrates when today’s review is done', () => {
    expect(getReviewSummary({ isLoading: false, pendingCount: 0, stats: stats({ reviewedToday: 3 }) }).title).toBe(
      'Bugünkü tekrarını tamamladın 🎉',
    );
  });

  it('suggests a pack when the list is empty', () => {
    expect(getReviewSummary({ isLoading: false, pendingCount: 0, stats: stats({ totalWords: 0 }) })).toMatchObject({
      title: 'İlk kelimeni ekle',
      action: 'packs',
    });
  });

  it('falls back to "nothing to review"', () => {
    expect(getReviewSummary({ isLoading: false, pendingCount: 0, stats: stats() }).title).toBe(
      'Bugün tekrar edecek kelimen yok',
    );
  });
});

describe('getRankSummary', () => {
  const board = (me: Leaderboard['me'], entries: Leaderboard['entries'] = []): Leaderboard => ({
    period: 'week',
    totalParticipants: 12,
    entries,
    me,
  });
  const entry = { name: 'Ada L.', isMe: false, score: 40, activeDays: 3, wordsAdded: 5, wordsReviewed: 10 };

  it('shows the user’s rank', () => {
    expect(getRankSummary(board({ ...entry, rank: 3, isMe: true, isVisible: true }), false)).toEqual({
      title: 'Bu hafta 3. sıradasın',
      subtitle: '40 puan · 12 kişi arasında',
    });
  });

  it('shows the leader when the user has no rank', () => {
    expect(
      getRankSummary(board({ ...entry, rank: null, isMe: true, isVisible: true }, [{ ...entry, rank: 1 }]), false),
    ).toEqual({ title: 'Bu hafta henüz sıralamada değilsin', subtitle: 'Lider 40 puanla Ada L.' });
  });

  it('shows a neutral teaser while loading', () => {
    expect(getRankSummary(undefined, true).title).toBe('Sıralamaya göz at');
  });
});
