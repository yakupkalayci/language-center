import { addAnswer, emptyReviewMessage, finishedMessage } from '../session';

describe('emptyReviewMessage', () => {
  it('asks to add words when the user has none', () => {
    expect(emptyReviewMessage(null).title).toBe('Henüz kelimen yok');
    expect(emptyReviewMessage({ dailyGoal: 10, reviewedToday: 0, totalWords: 0 }).title).toBe('Henüz kelimen yok');
  });

  it('congratulates when today is already reviewed', () => {
    expect(emptyReviewMessage({ dailyGoal: 10, reviewedToday: 4, totalWords: 20 }).emoji).toBe('🎉');
  });

  it('says nothing is due otherwise', () => {
    expect(emptyReviewMessage({ dailyGoal: 10, reviewedToday: 0, totalWords: 20 }).title).toBe(
      'Bugün tekrar edecek kelimen yok',
    );
  });
});

describe('finishedMessage', () => {
  it('mentions forgotten words only when there are some', () => {
    expect(finishedMessage({ remembered: 3, forgotten: 0 }).text).toBe(
      '3 kelimeyi biliyordun. Bildiklerin giderek daha seyrek tekrar edilecek.',
    );
    expect(finishedMessage({ remembered: 3, forgotten: 2 }).text).toContain(', 2 kelime yarın yeniden gelecek.');
  });
});

describe('addAnswer', () => {
  it('counts remembered and forgotten answers', () => {
    const r = addAnswer(addAnswer({ remembered: 0, forgotten: 0 }, true), false);
    expect(r).toEqual({ remembered: 1, forgotten: 1 });
  });
});
