import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import * as Speech from 'expo-speech';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import type { GameWord } from '@/api/games';
import { AppText, Button, Card } from '@/components/ui';
import { speakWord } from '@/features/words/wordMeta';
import { useAuthStore } from '@/store/auth';
import { fonts, palette, spacing } from '@/theme';

import { normalizeAnswer } from './shared';
import { useGameSession } from './useGameSession';
import { answerColors, CorrectCount, GameProgress, GameResult, GameSetup } from './ui';

// Web'deki ListenWriteGame: kelime sesli okunur, duyduğunu yazarsın.
export function ListenWriteGame() {
  const accent = useAuthStore((s) => s.user?.settings?.accentChoice);
  const session = useGameSession({ minWords: 1 });
  const { phase, questions } = session;
  const [count, setCount] = useState(10);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [result, setResult] = useState<'right' | 'wrong' | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [mistakes, setMistakes] = useState<GameWord[]>([]);
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const word = questions[index];

  // Her yeni kelimede otomatik oku ve kutuya odaklan.
  useEffect(() => {
    if (phase !== 'play' || !word) return;
    speakWord(word.word, accent);
    inputRef.current?.focus();
  }, [phase, word, accent]);

  useEffect(
    () => () => {
      clearTimeout(timer.current);
      Speech.stop();
    },
    [],
  );

  const start = () => {
    clearTimeout(timer.current);
    setIndex(0);
    setAnswer('');
    setResult(null);
    setShowHint(false);
    setCorrect(0);
    setMistakes([]);
    session.start(count);
  };

  const next = () => {
    setAnswer('');
    setResult(null);
    setShowHint(false);
    if (index + 1 >= questions.length) session.finish();
    else setIndex((i) => i + 1);
  };

  const check = () => {
    if (!word) return;
    if (result) {
      if (result === 'wrong') next();
      return;
    }
    if (!answer.trim()) return;
    if (normalizeAnswer(answer) === normalizeAnswer(word.word)) {
      setResult('right');
      setCorrect((c) => c + 1);
      timer.current = setTimeout(next, 900);
    } else {
      setResult('wrong');
      setMistakes((m) => [...m, word]);
    }
  };

  if (phase === 'setup' || phase === 'loading') {
    return (
      <GameSetup
        description="Kelime sesli okunacak; duyduğunu yaz. İstediğin kadar tekrar dinleyebilirsin."
        count={count}
        onCountChange={setCount}
        error={session.error}
        loading={phase === 'loading'}
        onStart={start}
      />
    );
  }

  if (phase === 'result') {
    return <GameResult correct={correct} total={questions.length} mistakes={mistakes} onRestart={start} />;
  }

  if (!word) return null;

  const tone = result ? answerColors[result] : null;

  return (
    <View style={styles.play}>
      <GameProgress current={index} total={questions.length} right={<CorrectCount value={correct} />} />
      <Card style={styles.listen}>
        <Pressable
          onPress={() => speakWord(word.word, accent)}
          accessibilityRole="button"
          accessibilityLabel="Tekrar dinle"
          style={({ pressed }) => [styles.speak, pressed && styles.speakPressed]}
        >
          <MaterialIcons name="volume-up" size={34} color={palette.brand[700]} />
        </Pressable>
        <AppText variant="caption">Tekrar dinlemek için dokun</AppText>
        {showHint ? (
          <AppText style={styles.hint} align="center">
            {word.description} · {[...word.word].length} harf
          </AppText>
        ) : (
          <Button title="İpucu göster" variant="ghost" size="sm" onPress={() => setShowHint(true)} disabled={!!result} />
        )}
      </Card>

      <TextInput
        ref={inputRef}
        value={answer}
        onChangeText={setAnswer}
        placeholder="Kelimeyi yaz"
        placeholderTextColor={palette.ink[400]}
        accessibilityLabel="Cevabın"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="off"
        spellCheck={false}
        returnKeyType={result === 'wrong' ? 'next' : 'done'}
        submitBehavior="submit"
        onSubmitEditing={check}
        editable={!result}
        style={[styles.input, tone && { borderColor: tone.borderColor, borderWidth: 2 }]}
      />

      {result === 'wrong' ? (
        <AppText variant="bodyStrong" align="center" color={palette.danger[600]}>
          Doğrusu: {word.word} ({word.description})
        </AppText>
      ) : null}
      {result === 'right' ? (
        <AppText variant="bodyStrong" align="center" color={palette.success[600]}>
          Doğru!
        </AppText>
      ) : null}

      <Button
        title={result === 'wrong' ? 'Devam' : 'Kontrol et'}
        variant="primary"
        size="lg"
        onPress={check}
        disabled={result === 'right' || (!result && !answer.trim())}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  play: { gap: spacing[4] },
  listen: { alignItems: 'center', gap: spacing[3], paddingVertical: spacing[8], paddingHorizontal: spacing[4] },
  speak: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: palette.brand[50],
    alignItems: 'center',
    justifyContent: 'center',
  },
  speakPressed: { backgroundColor: palette.brand[200] },
  hint: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22, color: palette.brand[700] },
  input: {
    height: 56,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: palette.ink[200],
    backgroundColor: '#FFFFFF',
    fontFamily: fonts.semibold,
    fontSize: 20,
    textAlign: 'center',
    color: palette.ink[900],
  },
});
