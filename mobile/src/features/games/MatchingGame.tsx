import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { GameWord } from '@/api/games';
import { AppText } from '@/components/ui';
import { fonts, palette, spacing } from '@/theme';

import { buildMatchingRound, MATCHING_MAX_WORDS } from './logic';
import { useGameSession } from './useGameSession';
import { answerColors, GameProgress, GameResult, GameSetup } from './ui';

const COUNT_OPTIONS = [4, 6, 8, MATCHING_MAX_WORDS];

type Side = 'word' | 'meaning';
type Selection = { side: Side; id: string } | null;

// Web'deki eşleştirme oyunu: kelimeyi ve anlamını seç. Diğer oyunlarla aynı kalıpta: sayı seçimi,
// yanlış denemeler sayılır, sonunda skor ve tekrar edilecekler listesi.
export function MatchingGame() {
  // Aynı anlamlı kelimeler aynı tura alınmadığından seçilecek sayıdan fazlasını çek.
  const session = useGameSession({ minWords: 2, poolSize: 30 });
  const { phase } = session;
  const [count, setCount] = useState(6);
  const [words, setWords] = useState<GameWord[]>([]);
  const [meanings, setMeanings] = useState<GameWord[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [missed, setMissed] = useState<GameWord[]>([]);
  const [moves, setMoves] = useState(0);
  const [selected, setSelected] = useState<Selection>(null);
  const [wrongPair, setWrongPair] = useState<{ word: string; meaning: string } | null>(null);
  const wrongTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(wrongTimer.current), []);

  const start = async () => {
    setMatched([]);
    setMissed([]);
    setMoves(0);
    setSelected(null);
    setWrongPair(null);
    const round = await session.start(count);
    if (!round) return;
    const built = buildMatchingRound(round.pool, count);
    setWords(built.words);
    setMeanings(built.meanings);
  };

  const pick = (side: Side, id: string) => {
    if (matched.includes(id) || wrongPair) return;
    if (!selected || selected.side === side) {
      setSelected(selected?.side === side && selected.id === id ? null : { side, id });
      return;
    }
    const wordId = side === 'word' ? id : selected.id;
    const meaningId = side === 'meaning' ? id : selected.id;
    setSelected(null);
    setMoves((m) => m + 1);
    if (wordId === meaningId) {
      const nextMatched = [...matched, wordId];
      setMatched(nextMatched);
      if (nextMatched.length === words.length) session.finish();
      return;
    }
    const word = words.find((w) => w.id === wordId);
    if (word) setMissed((m) => (m.some((w) => w.id === word.id) ? m : [...m, word]));
    setWrongPair({ word: wordId, meaning: meaningId });
    clearTimeout(wrongTimer.current);
    wrongTimer.current = setTimeout(() => setWrongPair(null), 600);
  };

  if (phase === 'setup' || phase === 'loading') {
    return (
      <GameSetup
        description="Soldaki kelimeyi sağdaki anlamıyla eşleştir: önce birine, sonra eşine dokun."
        count={count}
        onCountChange={setCount}
        countOptions={COUNT_OPTIONS}
        error={session.error}
        loading={phase === 'loading'}
        onStart={start}
      />
    );
  }

  if (phase === 'result') {
    return (
      <GameResult
        correct={words.length - missed.length}
        total={words.length}
        stats={[
          { label: 'eşleşme', value: words.length },
          { label: 'hamle', value: moves },
        ]}
        mistakes={missed}
        onRestart={start}
      />
    );
  }

  if (!words.length) return null;

  const cardState = (side: Side, id: string) => {
    if (matched.includes(id)) return 'matched';
    if (wrongPair && wrongPair[side] === id) return 'wrong';
    if (selected?.side === side && selected.id === id) return 'selected';
    return null;
  };

  return (
    <View style={styles.play}>
      <GameProgress
        current={matched.length}
        total={words.length}
        right={
          <AppText variant="small" color={palette.ink[500]}>
            {moves} hamle
          </AppText>
        }
      />
      <View style={styles.columns}>
        <View style={styles.column}>
          {words.map((word) => (
            <MatchCard
              key={word.id}
              text={word.word}
              strong
              state={cardState('word', word.id)}
              onPress={() => pick('word', word.id)}
            />
          ))}
        </View>
        <View style={styles.column}>
          {meanings.map((word) => (
            <MatchCard
              key={word.id}
              text={word.description}
              state={cardState('meaning', word.id)}
              onPress={() => pick('meaning', word.id)}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

type CardProps = {
  text: string;
  strong?: boolean;
  state: 'matched' | 'wrong' | 'selected' | null;
  onPress: () => void;
};

function MatchCard({ text, strong = false, state, onPress }: CardProps) {
  const tone = state === 'matched' ? answerColors.right : state === 'wrong' ? answerColors.wrong : null;
  return (
    <Pressable
      onPress={onPress}
      disabled={state === 'matched'}
      accessibilityRole="button"
      accessibilityState={{ selected: state === 'selected', disabled: state === 'matched' }}
      style={({ pressed }) => [
        styles.card,
        pressed && !state && styles.cardPressed,
        state === 'selected' && styles.cardSelected,
        tone && { backgroundColor: tone.backgroundColor, borderColor: tone.borderColor },
        state === 'matched' && styles.cardMatched,
      ]}
    >
      <AppText
        style={[styles.cardText, strong && styles.cardStrong, tone && { color: tone.color }]}
        align="center"
        numberOfLines={3}
      >
        {text}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  play: { gap: spacing[4] },
  columns: { flexDirection: 'row', gap: spacing[2] },
  column: { flex: 1, gap: spacing[2] },
  card: {
    minHeight: 60,
    justifyContent: 'center',
    paddingHorizontal: spacing[2],
    paddingVertical: spacing[2],
    borderRadius: 14,
    borderWidth: 2,
    borderColor: palette.ink[100],
    backgroundColor: '#FFFFFF',
  },
  cardPressed: { backgroundColor: palette.ink[50] },
  cardSelected: { borderColor: palette.brand[500], backgroundColor: palette.brand[50] },
  cardMatched: { opacity: 0.7 },
  cardText: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 19, color: palette.ink[700] },
  cardStrong: { fontFamily: fonts.extrabold, fontSize: 16, lineHeight: 21, color: palette.ink[900] },
});
