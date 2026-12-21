import type { SuccessResponse } from '@/types/api';

import { api } from './client';

// /words/random yalnızca oyunlar için gereken alanları döner.
export type GameWord = {
  id: string;
  word: string;
  type: string | null;
  description: string;
  examples: string | null;
  synonyms: string | null;
};

export type RandomWords = { words: GameWord[]; total: number };

// Kullanıcının tüm kelimeleri arasından rastgele seçim; total oyunun açılıp açılamayacağını söyler.
export async function getRandomWords(count: number): Promise<RandomWords> {
  const res = await api.get<SuccessResponse<RandomWords>>('/words/random', { params: { count } });
  return res.data.data;
}
