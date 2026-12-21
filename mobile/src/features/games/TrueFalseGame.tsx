import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { GameWord } from '@/api/games';
import { AppText, Button, Card } from '@/components/ui';
import { fonts, palette, spacing } from '@/theme';

import { buildCard, type TrueFalseCard } from './logic';
import { useGameSession } from './useGameSession';
import { GameResult, GameSetup } from './ui';

const ROUND_MS = 60_000;

// Web'deki TrueFalseGame: 60 saniyede olabildiğince çok doğru cevap.
export function TrueFalseGame() {
  const session = useGameSession({ minWords: 2, poolSize: 50 });
  const { phase, pool, finish } = session;
  const [card, setCard] = useState<TrueFalseCard | null>(null);
  // Süre zaman damgasıyla tutulur: uygulama arka plana alınsa da doğru akar.
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [mistakes, setMistakes] = useState<GameWord[]>([]);
  const [flash, setFlash] = useState<'right' | 'wrong' | null>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (phase !== 'play' || endsAt === null) return undefined;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= endsAt) finish();
    }, 250);
    return () => clearInterval(id);
  }, [phase, endsAt, finish]);

  useEffect(() => () => clearTimeout(flashTimer.current), []);

  const start = async () => {
    setCard(null);
    setEndsAt(null);
    setCorrect(0);
    setAnswered(0);
    setStreak(0);
    setBestStreak(0);
    setMistakes([]);
    setFlash(null);
    const round = await session.start(0);
    if (!round) return;
    const t = Date.now();
    setCard(buildCard(round.pool));
    setNow(t);
    setEndsAt(t + ROUND_MS);
  };

  const answer = (saysTrue: boolean) => {
    if (!card || phase !== 'play') return;
    const isRight = saysTrue === card.isTrue;
    setAnswered((n) => n + 1);
    if (isRight) {
      setCorrect((n) => n + 1);
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
    } else {
      setStreak(0);
      setMistakes((m) => (m.some((w) => w.id === card.word.id) ? m : [...m, card.word]));
    }
    setFlash(isRight ? 'right' : 'wrong');
    clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlash(null), 350);
    setCard(buildCard(pool, card.word.id));
  };

  if (phase === 'setup' || phase === 'loading') {
    return (
      <GameSetup
        description="Bir kelime ve bir anlam göreceksin. Anlam doğruysa Doğru, değilse Yanlış de. 60 saniyede olabildiğince çok doğru cevap ver."
        error={session.error}
        loading={phase === 'loading'}
        onStart={start}
      />
    );
  }

  if (phase === 'result') {
    return (
      <GameResult
        correct={correct}
        total={answered}
        stats={[
          { label: 'cevap', value: answered },
          { label: 'en uzun seri', value: bestStreak },
        ]}
        mistakes={mistakes}
        onRestart={start}
      />
    );
  }

  if (!card || endsAt === null) return null;

  const secondsLeft = Math.max(0, Math.ceil((endsAt - now) / 1000));
  const borderColor =
    flash === 'right' ? palette.success[500] : flash === 'wrong' ? palette.danger[500] : palette.ink[100];

  return (
    <View style={styles.play}>
      <View style={styles.top}>
        <AppText
          style={[styles.timer, secondsLeft <= 10 && styles.timerLow]}
          accessibilityLabel={`${secondsLeft} saniye kaldı`}
        >
          ⏱ {secondsLeft} sn
        </AppText>
        <AppText variant="small" color={palette.ink[500]}>
          {correct} doğru · seri {streak}
        </AppText>
      </View>
      <Card style={[styles.card, { borderColor }]}>
        <AppText style={styles.word} align="center">
          {card.word.word}
        </AppText>
        <AppText variant="caption" align="center">
          anlamı
        </AppText>
        <AppText style={styles.meaning} align="center">
          {card.meaning}
        </AppText>
      </Card>
      <View style={styles.row}>
        <Button title="✕ Yanlış" variant="danger" size="lg" onPress={() => answer(false)} style={styles.answer} />
        <Button title="✓ Doğru" variant="success" size="lg" onPress={() => answer(true)} style={styles.answer} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  play: { gap: spacing[4] },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  timer: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 26, color: palette.ink[700] },
  timerLow: { color: palette.danger[500] },
  card: { borderWidth: 2, paddingVertical: spacing[10], paddingHorizontal: spacing[4], gap: spacing[2] },
  word: { fontFamily: fonts.extrabold, fontSize: 28, lineHeight: 34, color: palette.ink[900] },
  meaning: { fontFamily: fonts.semibold, fontSize: 20, lineHeight: 26, color: palette.brand[700] },
  row: { flexDirection: 'row', gap: spacing[3] },
  answer: { flex: 1, minHeight: 64 },
});
