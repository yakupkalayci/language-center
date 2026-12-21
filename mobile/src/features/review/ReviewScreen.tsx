import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert as NativeAlert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { useDailyReview, useInvalidateWords, useMarkReviewed } from '@/api/queries';
import { AppText, Button, Card, Screen } from '@/components/ui';
import { speakWord, wordTypeLabel } from '@/features/words/wordMeta';
import { useAuthStore } from '@/store/auth';
import { fonts, palette, shadows, spacing } from '@/theme';
import type { Word } from '@/types/api';

import { addAnswer, emptyReviewMessage, finishedMessage, type ReviewResult } from './session';

// Web'deki DailyWordsModal: kelimeyi gör, anlamını hatırlamaya çalış, kontrol et, cevapla.
export function ReviewScreen() {
  const accent = useAuthStore((s) => s.user?.settings?.accentChoice);
  const review = useDailyReview({ fresh: true });
  const markReviewed = useMarkReviewed();
  const invalidateWords = useInvalidateWords();

  // Oturumun kelimeleri açılıştaki listeden sabitlenir: cevaplar kaydedildikçe sunucudaki liste
  // küçülse de sıra ve "3 / 10" sayacı kaymaz.
  const [words, setWords] = useState<Word[] | null>(null);
  if (words === null && review.isFetchedAfterMount && review.data) {
    setWords(review.data.words);
  }

  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [result, setResult] = useState<ReviewResult>({ remembered: 0, forgotten: 0 });
  const answeredRef = useRef(false);

  // Cevap verildiyse çıkarken listeler, ana sayfa ve sıralama yenilensin.
  useEffect(
    () => () => {
      if (answeredRef.current) invalidateWords();
    },
    [invalidateWords],
  );

  const total = words?.length ?? 0;
  const finished = total > 0 && index >= total;
  const word = finished ? undefined : words?.[index];

  // Cevap kaydedilmeden sonraki kelimeye geçilmez: hiçbir cevap kaybolmaz (web ile aynı).
  const answer = async (remembered: boolean) => {
    if (!word || markReviewed.isPending) return;
    try {
      await markReviewed.mutateAsync({ id: word.id, remembered });
      answeredRef.current = true;
      setResult((prev) => addAnswer(prev, remembered));
      setRevealed(false);
      setIndex((i) => i + 1);
      if (index + 1 >= total) invalidateWords();
    } catch {
      NativeAlert.alert('Cevabın kaydedilemedi', 'Lütfen tekrar dene.');
    }
  };

  if (words === null) {
    return (
      <Screen edges={[]}>
        {review.isError ? (
          <Message emoji="⚠️" title="Tekrar listesi yüklenemedi" text="İnternet bağlantını kontrol edip tekrar dene.">
            <Button title="Tekrar dene" variant="outline" onPress={() => review.refetch()} />
          </Message>
        ) : (
          <ActivityIndicator color={palette.brand[600]} style={styles.loading} />
        )}
      </Screen>
    );
  }

  if (total === 0) {
    const empty = emptyReviewMessage(review.data?.stats ?? null);
    return (
      <Screen edges={[]}>
        <Message {...empty}>
          {review.data?.stats?.totalWords ? (
            <Button title="Geri dön" variant="outline" onPress={() => router.back()} />
          ) : (
            <View style={styles.row}>
              <Button title="Hazır paket seç" variant="outline" onPress={() => router.replace('/kelime-paketleri')} style={styles.flex} />
              <Button title="Kelime ekle" variant="primary" onPress={() => router.replace('/kelime-formu')} style={styles.flex} />
            </View>
          )}
        </Message>
      </Screen>
    );
  }

  const progress = Math.min(index, total) / total;

  return (
    <Screen edges={[]}>
      <View style={styles.header}>
        <AppText variant="caption">Bugünün tekrarı</AppText>
        {!finished ? <AppText variant="title">{`${index + 1} / ${total} kelime`}</AppText> : null}
        <View
          style={styles.track}
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 0, max: total, now: Math.min(index, total) }}
        >
          <View style={[styles.fill, { width: `${progress * 100}%` }]} />
        </View>
      </View>

      {finished ? (
        <Message {...finishedMessage(result)} />
      ) : word ? (
        <ScrollView style={styles.flex} contentContainerStyle={styles.cardWrap} showsVerticalScrollIndicator={false}>
          <Card style={styles.card}>
            {word.type ? (
              <View style={styles.typePill}>
                <AppText style={styles.typeText}>{wordTypeLabel(word.type)?.toLocaleUpperCase('tr-TR')}</AppText>
              </View>
            ) : null}
            <AppText style={styles.word} align="center">
              {word.word}
            </AppText>
            <Pressable
              onPress={() => speakWord(word.word, accent)}
              accessibilityRole="button"
              accessibilityLabel={`Sesli dinle: ${word.word}`}
              style={({ pressed }) => [styles.speak, pressed && styles.speakPressed]}
            >
              <MaterialIcons name="volume-up" size={26} color="#FFFFFF" />
            </Pressable>
            {revealed ? (
              <Animated.View entering={FadeIn.duration(200)} style={styles.answer}>
                {word.description ? (
                  <AppText style={styles.description} align="center">
                    {word.description}
                  </AppText>
                ) : null}
                {word.examples ? (
                  <AppText style={styles.example} align="center">
                    “{word.examples}”
                  </AppText>
                ) : null}
              </Animated.View>
            ) : (
              <AppText variant="muted" align="center" style={styles.hint}>
                Anlamını hatırlamaya çalış, sonra kontrol et.
              </AppText>
            )}
          </Card>
        </ScrollView>
      ) : null}

      <View style={styles.row}>
        {finished ? (
          <Button title="Kapat" variant="primary" size="lg" onPress={() => router.back()} style={styles.flex} />
        ) : revealed ? (
          <>
            <Button
              title="Tekrar göster"
              variant="outline"
              size="lg"
              onPress={() => answer(false)}
              disabled={markReviewed.isPending}
              style={styles.flex}
            />
            <Button
              title="Biliyorum"
              variant="primary"
              size="lg"
              onPress={() => answer(true)}
              loading={markReviewed.isPending}
              style={styles.flex}
            />
          </>
        ) : (
          <Button title="Anlamını göster" variant="primary" size="lg" onPress={() => setRevealed(true)} style={styles.flex} />
        )}
      </View>
    </Screen>
  );
}

type MessageProps = { emoji: string; title: string; text: string; children?: React.ReactNode };

function Message({ emoji, title, text, children }: MessageProps) {
  return (
    <View style={styles.message}>
      <AppText style={styles.emoji}>{emoji}</AppText>
      <AppText variant="title" align="center">
        {title}
      </AppText>
      <AppText variant="muted" align="center">
        {text}
      </AppText>
      {children ? <View style={styles.messageActions}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  loading: { flex: 1 },
  row: { flexDirection: 'row', gap: spacing[3] },
  header: { gap: spacing[1] },
  track: { height: 8, borderRadius: 4, backgroundColor: palette.ink[200], overflow: 'hidden', marginTop: spacing[2] },
  fill: { height: '100%', borderRadius: 4, backgroundColor: palette.brand[500] },
  cardWrap: { flexGrow: 1, justifyContent: 'center', paddingVertical: spacing[2] },
  card: { alignItems: 'center', paddingVertical: spacing[8], paddingHorizontal: spacing[6], ...shadows.md },
  typePill: {
    backgroundColor: palette.brand[50],
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  typeText: { fontFamily: fonts.extrabold, fontSize: 11, letterSpacing: 0.9, color: palette.brand[700] },
  word: {
    marginTop: spacing[3],
    fontFamily: fonts.extrabold,
    fontSize: 36,
    lineHeight: 42,
    letterSpacing: -1,
    color: palette.ink[900],
  },
  speak: {
    marginTop: spacing[5],
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: palette.brand[600],
    alignItems: 'center',
    justifyContent: 'center',
  },
  speakPressed: { backgroundColor: palette.brand[700] },
  answer: { marginTop: spacing[5], gap: spacing[3], alignItems: 'center' },
  description: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 24, color: palette.ink[700] },
  example: { fontFamily: fonts.medium, fontStyle: 'italic', fontSize: 15, lineHeight: 22, color: palette.ink[600] },
  hint: { marginTop: spacing[5] },
  message: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: spacing[3], paddingHorizontal: spacing[2] },
  emoji: { fontSize: 44, lineHeight: 54 },
  messageActions: { alignSelf: 'stretch', marginTop: spacing[3] },
});
