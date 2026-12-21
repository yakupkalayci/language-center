import type { GameWord } from '@/api/games';

import {
  buildCard,
  buildMatchingRound,
  buildPuzzle,
  buildQuestion,
  isPlayableForLetters,
  isPuzzleSolved,
  scoreMessage,
} from '../logic';
import { normalizeAnswer } from '../shared';

const w = (id: string, word: string, description: string): GameWord => ({
  id,
  word,
  description,
  type: null,
  examples: null,
  synonyms: null,
});

const pool = [
  w('1', 'borrow', 'ödünç almak'),
  w('2', 'achieve', 'başarmak'),
  w('3', 'avoid', 'kaçınmak'),
  w('4', 'afford', 'gücü yetmek'),
  w('5', 'reach', 'başarmak'), // 2 ile aynı anlam
];

describe('buildQuestion', () => {
  it('has the right answer and three distinct distractors', () => {
    for (let i = 0; i < 20; i++) {
      const q = buildQuestion(pool[1], pool, 'en-tr');
      expect(q.prompt).toBe('achieve');
      expect(q.options).toHaveLength(4);
      expect(q.options.filter((o) => o.id === '2')).toHaveLength(1);
      // Aynı anlamdaki "reach" yanlış şık olamaz.
      expect(q.options.map((o) => o.id)).not.toContain('5');
    }
  });

  it('shows the meaning and English options in tr-en mode', () => {
    const q = buildQuestion(pool[0], pool, 'tr-en');
    expect(q.prompt).toBe('ödünç almak');
    expect(q.options.map((o) => o.text)).toContain('borrow');
  });
});

describe('buildCard', () => {
  it('pairs a wrong meaning only from a different word and never repeats the previous word', () => {
    for (let i = 0; i < 50; i++) {
      const card = buildCard(pool, '1');
      expect(card.word.id).not.toBe('1');
      if (card.isTrue) expect(card.meaning).toBe(card.word.description);
      else expect(card.meaning).not.toBe(card.word.description);
    }
  });
});

describe('letters', () => {
  it('keeps spaces fixed and checks the placed order', () => {
    const used = new Set<number>();
    const puzzle = buildPuzzle(w('9', 'figure out', 'çözmek'));
    expect(puzzle.letterCount).toBe(9);
    const order = [...'figureout'].map((char) => {
      const tile = puzzle.tiles.find((t) => t.char === char && !used.has(t.id))!;
      used.add(tile.id);
      return tile.id;
    });
    expect(isPuzzleSolved(puzzle, order)).toBe(true);
    expect(isPuzzleSolved(puzzle, [...order].reverse())).toBe(false);
  });

  it('skips words that are too short or too long', () => {
    expect(isPlayableForLetters(w('a', 'a', 'x'))).toBe(false);
    expect(isPlayableForLetters(w('b', 'go', 'gitmek'))).toBe(true);
    expect(isPlayableForLetters(w('c', 'internationalization', 'x'))).toBe(false);
  });
});

describe('buildMatchingRound', () => {
  it('never puts two words with the same meaning in one round', () => {
    for (let i = 0; i < 20; i++) {
      const round = buildMatchingRound(pool, 10);
      const ids = round.words.map((x) => x.id);
      expect(ids.includes('2') && ids.includes('5')).toBe(false);
      expect(round.words).toHaveLength(4);
      expect([...round.meanings].sort((a, b) => a.id.localeCompare(b.id))).toEqual(
        [...round.words].sort((a, b) => a.id.localeCompare(b.id)),
      );
    }
  });
});

describe('shared web helpers', () => {
  it('ignores case, extra spaces and curly apostrophes', () => {
    expect(normalizeAnswer('  Can’t   Stop ')).toBe("can't stop");
  });
});

describe('scoreMessage', () => {
  it('matches the web thresholds', () => {
    expect(scoreMessage(10, 10)).toBe('Kusursuz! 🎉');
    expect(scoreMessage(8, 10)).toBe('Harika gidiyorsun!');
    expect(scoreMessage(5, 10)).toBe('Fena değil, biraz daha tekrar.');
    expect(scoreMessage(0, 0)).toBe('Bu kelimeleri tekrar etme zamanı.');
  });
});
