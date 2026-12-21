import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { GameWord } from '@/api/games';
import { AppText, Button, Card } from '@/components/ui';
import { fonts, palette, spacing } from '@/theme';

import { buildQuestion, QUIZ_OPTION_COUNT, type QuizDirection } from './logic';
import { useGameSession } from './useGameSession';
import { answerColors, CorrectCount, GameProgress, GameResult, GameSetup, OptionChips } from './ui';

const DIRECTIONS: { value: QuizDirection; label: string }[] = [
  { value: 'en-tr', label: 'İngilizce → Türkçe' },
  { value: 'tr-en', label: 'Türkçe → İngilizce' },
];

// Web'deki QuizGame: bir kelime ve dört şık; doğruysa kendiliğinden ilerler.
export function QuizGame() {
  const session = useGameSession({ minWords: QUIZ_OPTION_COUNT, poolSize: 30 });
  const [count, setCount] = useState(10);
  const [direction, setDirection] = useState<QuizDirection>('en-tr');
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [correct, setCorrect] = useState(0);
  const [mistakes, setMistakes] = useState<GameWord[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Sorular yeni tur başlayınca kurulur; yön seçimi yalnızca kurulum ekranında değişebilir.
  const questions = useMemo(
    () => session.questions.map((word) => buildQuestion(word, session.pool, direction)),
    [session.questions, session.pool, direction],
  );
  const question = questions[index];

  useEffect(() => () => clearTimeout(timer.current), []);

  const start = () => {
    clearTimeout(timer.current);
    setIndex(0);
    setSelected(null);
    setCorrect(0);
    setMistakes([]);
    session.start(count);
  };

  const next = () => {
    setSelected(null);
    if (index + 1 >= questions.length) session.finish();
    else setIndex((i) => i + 1);
  };

  const answer = (id: string) => {
    if (selected || !question) return;
    setSelected(id);
    if (id === question.word.id) {
      setCorrect((c) => c + 1);
      timer.current = setTimeout(next, 800);
    } else {
      setMistakes((m) => [...m, question.word]);
    }
  };

  if (session.phase === 'setup' || session.phase === 'loading') {
    return (
      <GameSetup
        description="Her soruda bir kelime ve dört şık göreceksin. Doğru anlamı seç."
        count={count}
        onCountChange={setCount}
        error={session.error}
        loading={session.phase === 'loading'}
        onStart={start}
      >
        <OptionChips label="Yön" options={DIRECTIONS} value={direction} onChange={setDirection} />
      </GameSetup>
    );
  }

  if (session.phase === 'result') {
    return <GameResult correct={correct} total={questions.length} mistakes={mistakes} onRestart={start} />;
  }

  if (!question) return null;

  return (
    <View style={styles.play}>
      <GameProgress current={index} total={questions.length} right={<CorrectCount value={correct} />} />
      <Card style={styles.prompt}>
        <AppText style={styles.promptText} align="center">
          {question.prompt}
        </AppText>
      </Card>
      <View style={styles.options}>
        {question.options.map((option) => {
          const isAnswer = option.id === question.word.id;
          const tone = !selected ? null : isAnswer ? answerColors.right : option.id === selected ? answerColors.wrong : null;
          return (
            <Pressable
              key={option.id}
              onPress={() => answer(option.id)}
              disabled={!!selected}
              accessibilityRole="button"
              accessibilityState={{ disabled: !!selected, selected: option.id === selected }}
              accessibilityHint={selected && isAnswer ? 'Doğru cevap' : undefined}
              style={({ pressed }) => [
                styles.option,
                pressed && styles.optionPressed,
                tone && { backgroundColor: tone.backgroundColor, borderColor: tone.borderColor },
                selected && !tone && styles.optionMuted,
              ]}
            >
              <AppText style={[styles.optionText, tone && { color: tone.color }]}>{option.text}</AppText>
            </Pressable>
          );
        })}
      </View>
      {selected && selected !== question.word.id ? <Button title="Devam" variant="primary" onPress={next} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  play: { gap: spacing[4] },
  prompt: { paddingVertical: spacing[8], paddingHorizontal: spacing[4] },
  promptText: { fontFamily: fonts.extrabold, fontSize: 26, lineHeight: 32, color: palette.ink[900] },
  options: { gap: spacing[2] },
  option: {
    minHeight: 52,
    justifyContent: 'center',
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    borderRadius: 14,
    borderWidth: 1,
    borderColor: palette.ink[200],
    backgroundColor: '#FFFFFF',
  },
  optionPressed: { backgroundColor: palette.ink[50] },
  optionMuted: { opacity: 0.6 },
  optionText: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22, color: palette.ink[900] },
});
