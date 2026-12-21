import type { GameWord } from '@/api/games';

import { sameMeaning, shuffle } from './shared';

// --- Hızlı Test -------------------------------------------------------------

export const QUIZ_OPTION_COUNT = 4;

export type QuizDirection = 'en-tr' | 'tr-en';

export type QuizQuestion = { word: GameWord; prompt: string; options: { id: string; text: string }[] };

// Doğru cevap + havuzdan farklı anlamlı 3 yanlış şık (web'deki QuizGame).
export function buildQuestion(word: GameWord, pool: GameWord[], direction: QuizDirection): QuizQuestion {
  const key = direction === 'en-tr' ? 'description' : 'word';
  const distractors: GameWord[] = [];
  for (const candidate of shuffle(pool)) {
    if (distractors.length === QUIZ_OPTION_COUNT - 1) break;
    if (candidate.id === word.id) continue;
    if (sameMeaning(candidate[key], word[key])) continue;
    if (distractors.some((d) => sameMeaning(d[key], candidate[key]))) continue;
    distractors.push(candidate);
  }
  return {
    word,
    prompt: direction === 'en-tr' ? word.word : word.description,
    options: shuffle([word, ...distractors]).map((item) => ({ id: item.id, text: item[key] })),
  };
}

// --- Doğru mu, Yanlış mı? ---------------------------------------------------

export type TrueFalseCard = { word: GameWord; meaning: string; isTrue: boolean };

const pickRandom = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];

// Yarı yarıya doğru eşleşme ya da başka bir kelimenin (farklı) anlamı; aynı kelime arka arkaya gelmez.
export function buildCard(pool: GameWord[], previousId?: string): TrueFalseCard {
  const candidates = pool.length > 1 ? pool.filter((w) => w.id !== previousId) : pool;
  const word = pickRandom(candidates);
  const others = pool.filter((w) => w.id !== word.id && !sameMeaning(w.description, word.description));
  const showTrue = others.length === 0 || Math.random() < 0.5;
  return { word, meaning: showTrue ? word.description : pickRandom(others).description, isTrue: showTrue };
}

// --- Harfleri Diz -----------------------------------------------------------

export const MAX_LETTERS = 16;

export type Puzzle = { chars: string[]; tiles: { id: number; char: string }[]; letterCount: number };

const isLetter = (char: string) => char.trim() !== '';

// Boşluklar sabit kalır; diğer karakterler karıştırılmış kutucuk olur.
export function buildPuzzle(word: GameWord): Puzzle {
  const chars = [...word.word];
  const letters = chars.filter(isLetter);
  let tiles = shuffle(letters).map((char, id) => ({ id, char }));
  const original = letters.join('');
  // Karışık hâli kelimenin kendisiyle aynı çıkarsa yeniden karıştır.
  for (let i = 0; i < 5 && tiles.length > 1 && tiles.map((t) => t.char).join('') === original; i++) {
    tiles = shuffle(tiles);
  }
  return { chars, tiles, letterCount: letters.length };
}

export const isPlayableForLetters = (word: GameWord) => {
  const count = [...word.word].filter(isLetter).length;
  return count >= 2 && count <= MAX_LETTERS;
};

export function isPuzzleSolved(puzzle: Puzzle, placed: number[]) {
  if (placed.length !== puzzle.letterCount) return false;
  const built = placed.map((id) => puzzle.tiles.find((t) => t.id === id)?.char ?? '').join('');
  const target = puzzle.chars.filter(isLetter).join('');
  return built.toLocaleLowerCase('en-US') === target.toLocaleLowerCase('en-US');
}

// --- Eşleştirme -------------------------------------------------------------

export const MATCHING_MAX_WORDS = 10;

// Kelime sütunu rastgele, anlam sütunu ayrıca karıştırılmış. Aynı anlamı taşıyan kelimeler
// aynı turda yer almaz: hangi kelimeye ait olduğu belirsiz kalırdı.
export function buildMatchingRound(pool: GameWord[], count: number) {
  const picked: GameWord[] = [];
  for (const word of shuffle(pool)) {
    if (picked.length === count) break;
    if (picked.some((p) => sameMeaning(p.description, word.description))) continue;
    picked.push(word);
  }
  return { words: picked, meanings: shuffle(picked) };
}

// --- Sonuç ------------------------------------------------------------------

export function scoreMessage(correct: number, total: number) {
  const ratio = total ? correct / total : 0;
  if (ratio === 1) return 'Kusursuz! 🎉';
  if (ratio >= 0.8) return 'Harika gidiyorsun!';
  if (ratio >= 0.5) return 'Fena değil, biraz daha tekrar.';
  return 'Bu kelimeleri tekrar etme zamanı.';
}
