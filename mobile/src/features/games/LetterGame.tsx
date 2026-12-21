import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { GameWord } from '@/api/games';
import { AppText, Button, Card } from '@/components/ui';
import { fonts, palette, spacing } from '@/theme';

import { buildPuzzle, isPlayableForLetters, isPuzzleSolved, MAX_LETTERS } from './logic';
import { useGameSession } from './useGameSession';
import { answerColors, CorrectCount, GameProgress, GameResult, GameSetup } from './ui';

type TileState = 'right' | 'wrong' | null;

// Web'deki LetterGame: Türkçe anlamı verilen kelimenin karışık harflerini sırayla diz.
export function LetterGame() {
  // Uygun (2–16 harfli) kelime bulmak için soru sayısından fazlasını çek.
  const session = useGameSession({ minWords: 1, poolSize: 50 });
  const { phase } = session;
  const [count, setCount] = useState(10);
  const [index, setIndex] = useState(0);
  const [placed, setPlaced] = useState<number[]>([]);
  const [state, setState] = useState<'right' | 'wrong' | 'revealed' | null>(null);
  const [correct, setCorrect] = useState(0);
  const [mistakes, setMistakes] = useState<GameWord[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const words = useMemo(() => session.pool.filter(isPlayableForLetters).slice(0, count), [session.pool, count]);
  const word = words[index];
  const puzzle = useMemo(() => (word ? buildPuzzle(word) : null), [word]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const start = () => {
    clearTimeout(timer.current);
    setIndex(0);
    setPlaced([]);
    setState(null);
    setCorrect(0);
    setMistakes([]);
    session.start(count);
  };

  const next = () => {
    setPlaced([]);
    setState(null);
    if (index + 1 >= words.length) session.finish();
    else setIndex((i) => i + 1);
  };

  const locked = state === 'right' || state === 'revealed';

  const placeTile = (id: number) => {
    if (!puzzle || locked || placed.includes(id)) return;
    const nextPlaced = [...placed, id];
    setPlaced(nextPlaced);
    if (nextPlaced.length < puzzle.letterCount) {
      setState(null);
    } else if (isPuzzleSolved(puzzle, nextPlaced)) {
      setState('right');
      setCorrect((c) => c + 1);
      timer.current = setTimeout(next, 900);
    } else {
      setState('wrong');
    }
  };

  const removeAt = (slot: number) => {
    if (locked) return;
    setPlaced((p) => p.filter((_, i) => i !== slot));
    setState(null);
  };

  const reveal = () => {
    if (!word) return;
    setState('revealed');
    setMistakes((m) => [...m, word]);
  };

  const noPlayableWords = phase === 'play' && words.length === 0;

  if (phase === 'setup' || phase === 'loading' || noPlayableWords) {
    return (
      <GameSetup
        description="Türkçe anlamı verilen kelimenin harfleri karışık. Harflere doğru sırayla dokun; yanlış harfe tekrar dokunarak geri alabilirsin."
        count={count}
        onCountChange={setCount}
        error={noPlayableWords ? `Listende bu oyuna uygun (2–${MAX_LETTERS} harfli) kelime bulunamadı.` : session.error}
        loading={phase === 'loading'}
        onStart={start}
      />
    );
  }

  if (phase === 'result') {
    return <GameResult correct={correct} total={words.length} mistakes={mistakes} onRestart={start} />;
  }

  if (!word || !puzzle) return null;

  // Cevap alanı: boşluklar sabit, diğer yerler sırayla dolar.
  let letterIndex = 0;
  const slots = puzzle.chars.map((char, position) => {
    if (char.trim() === '') return <View key={`space-${position}`} style={styles.space} />;
    const slot = letterIndex++;
    const tileId = placed[slot];
    const shown =
      state === 'revealed' ? char : tileId !== undefined ? puzzle.tiles.find((t) => t.id === tileId)?.char : '';
    if (!shown) return <View key={`slot-${position}`} style={[styles.tile, styles.emptySlot]} />;
    return (
      <Tile
        key={`slot-${position}`}
        char={shown}
        state={state === 'revealed' ? 'wrong' : (state as TileState)}
        label={locked ? `${slot + 1}. harf ${shown}` : `${slot + 1}. harf ${shown}, geri almak için dokun`}
        onPress={() => removeAt(slot)}
      />
    );
  });

  return (
    <View style={styles.play}>
      <GameProgress current={index} total={words.length} right={<CorrectCount value={correct} />} />
      <Card style={styles.meaning}>
        <AppText variant="caption" align="center">
          Anlamı
        </AppText>
        <AppText style={styles.meaningText} align="center">
          {word.description}
        </AppText>
      </Card>

      <View style={styles.tiles} accessibilityLabel="Cevabın">
        {slots}
      </View>

      <View style={styles.tiles}>
        {puzzle.tiles.map((tile) => (
          <Tile
            key={tile.id}
            char={tile.char}
            hidden={placed.includes(tile.id) || state === 'revealed'}
            label={`${tile.char} harfini yerleştir`}
            onPress={() => placeTile(tile.id)}
          />
        ))}
      </View>

      {state === 'wrong' ? (
        <AppText variant="bodyStrong" align="center" color={palette.danger[600]}>
          Olmadı. Harflere dokunarak düzelt.
        </AppText>
      ) : null}
      {state === 'right' ? (
        <AppText variant="bodyStrong" align="center" color={palette.success[600]}>
          Doğru!
        </AppText>
      ) : null}

      {state === 'revealed' ? (
        <Button title="Devam" variant="primary" onPress={next} />
      ) : (
        <View style={styles.row}>
          <Button
            title="Temizle"
            variant="outline"
            onPress={() => {
              setPlaced([]);
              setState(null);
            }}
            disabled={!placed.length || state === 'right'}
            style={styles.flex}
          />
          <Button title="Pas geç" variant="ghost" onPress={reveal} disabled={state === 'right'} style={styles.flex} />
        </View>
      )}
    </View>
  );
}

type TileProps = { char: string; state?: TileState; hidden?: boolean; label: string; onPress: () => void };

function Tile({ char, state = null, hidden = false, label, onPress }: TileProps) {
  const tone = state ? answerColors[state] : null;
  return (
    <Pressable
      onPress={onPress}
      disabled={hidden}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityElementsHidden={hidden}
      importantForAccessibility={hidden ? 'no-hide-descendants' : 'auto'}
      style={({ pressed }) => [
        styles.tile,
        styles.filledTile,
        tone && { backgroundColor: tone.backgroundColor, borderColor: tone.borderColor },
        pressed && !tone && styles.tilePressed,
        hidden && styles.hidden,
      ]}
    >
      <AppText style={[styles.tileText, tone && { color: tone.color }]}>{char.toLocaleLowerCase('en-US')}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', gap: spacing[2] },
  play: { gap: spacing[5] },
  meaning: { paddingVertical: spacing[6], paddingHorizontal: spacing[4], gap: 2 },
  meaningText: { fontFamily: fonts.extrabold, fontSize: 22, lineHeight: 28, color: palette.brand[700] },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, minHeight: 46 },
  space: { width: 14 },
  tile: { width: 40, height: 46, borderRadius: 12, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  emptySlot: { borderStyle: 'dashed', borderColor: palette.ink[200] },
  filledTile: {
    backgroundColor: '#FFFFFF',
    borderColor: palette.ink[200],
    boxShadow: '0 2px 0 rgba(20,19,40,0.08)',
  },
  tilePressed: { backgroundColor: palette.ink[50] },
  hidden: { opacity: 0 },
  tileText: { fontFamily: fonts.extrabold, fontSize: 20, lineHeight: 26, color: palette.ink[900] },
});
