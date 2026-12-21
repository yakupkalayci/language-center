import { useCallback, useState } from 'react';

import { getRandomWords, type GameWord } from '@/api/games';

export type GamePhase = 'setup' | 'loading' | 'play' | 'result';

// Oyunların ortak akışı (web'deki useGameSession): kurulum → yükleniyor → oyun → sonuç.
// Kelimeler her turda sunucudan, kullanıcının tüm kelimeleri arasından rastgele gelir.
export function useGameSession({ minWords = 1, poolSize = 0 } = {}) {
  const [phase, setPhase] = useState<GamePhase>('setup');
  const [questions, setQuestions] = useState<GameWord[]>([]);
  const [pool, setPool] = useState<GameWord[]>([]);
  const [error, setError] = useState('');

  const start = useCallback(
    // Turun kelimelerini de döner: oyun ilk kartı/sayaç başlangıcını olay içinde kurabilsin.
    async (count: number): Promise<{ questions: GameWord[]; pool: GameWord[] } | null> => {
      setError('');
      setPhase('loading');
      try {
        const { words, total } = await getRandomWords(Math.max(count || 0, poolSize, 1));
        if (total < minWords) {
          setError(`Bu oyun için listende en az ${minWords} kelime olmalı. Şu an ${total} kelimen var.`);
          setPhase('setup');
          return null;
        }
        const round = { questions: count ? words.slice(0, count) : words, pool: words };
        setPool(round.pool);
        setQuestions(round.questions);
        setPhase('play');
        return round;
      } catch {
        setError('Kelimeler yüklenemedi. Tekrar dene.');
        setPhase('setup');
        return null;
      }
    },
    [minWords, poolSize],
  );

  const finish = useCallback(() => setPhase('result'), []);

  return { phase, questions, pool, error, start, finish };
}
