import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { GameWord } from '@/api/games';
import { AppText, Button, Card } from '@/components/ui';
import { fonts, palette, spacing } from '@/theme';

import type { GameInfo } from './catalog';
import { scoreMessage } from './logic';

export const COUNT_OPTIONS = [5, 10, 15, 20];

type ChipsProps<T extends string | number> = {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

// Web'deki seçili/seçili olmayan küçük düğme grubu (kelime sayısı, yön).
export function OptionChips<T extends string | number>({ label, options, value, onChange }: ChipsProps<T>) {
  return (
    <View style={styles.block}>
      <AppText variant="bodyStrong">{label}</AppText>
      <View style={styles.chips} accessibilityRole="radiogroup" accessibilityLabel={label}>
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <Pressable
              key={String(option.value)}
              onPress={() => onChange(option.value)}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              style={[styles.chip, selected && styles.chipSelected]}
            >
              <AppText style={[styles.chipText, selected && styles.chipTextSelected]}>{option.label}</AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

type SetupProps = {
  description: string;
  count?: number;
  onCountChange?: (count: number) => void;
  countOptions?: number[];
  children?: ReactNode;
  error?: string;
  loading: boolean;
  onStart: () => void;
};

// Oyun başlamadan önceki ekran: açıklama, kelime sayısı ve ek seçenekler.
export function GameSetup({
  description,
  count,
  onCountChange,
  countOptions = COUNT_OPTIONS,
  children,
  error,
  loading,
  onStart,
}: SetupProps) {
  return (
    <View style={styles.setup}>
      <AppText variant="body" color={palette.ink[600]}>
        {description}
      </AppText>
      {count != null && onCountChange ? (
        <View style={styles.block}>
          <OptionChips
            label="Kaç kelimeyle oynamak istersin?"
            options={countOptions.map((n) => ({ value: n, label: String(n) }))}
            value={count}
            onChange={onCountChange}
          />
          <AppText variant="caption">Kelimeler tüm listenden rastgele seçilir.</AppText>
        </View>
      ) : null}
      {children}
      {error ? (
        <View style={styles.error}>
          <AppText variant="small" color={palette.danger[600]}>
            {error}
          </AppText>
        </View>
      ) : null}
      <Button title="Başla" variant="primary" size="lg" loading={loading} onPress={onStart} />
    </View>
  );
}

export function GameProgress({ current, total, right }: { current: number; total: number; right?: ReactNode }) {
  return (
    <View style={styles.progress}>
      <View style={styles.progressRow}>
        <AppText variant="small" color={palette.ink[500]}>
          {Math.min(current + 1, total)} / {total}
        </AppText>
        {right}
      </View>
      <View
        style={styles.track}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: total, now: current }}
      >
        <View style={[styles.fill, { width: `${total ? (current / total) * 100 : 0}%` }]} />
      </View>
    </View>
  );
}

export function CorrectCount({ value }: { value: number }) {
  return (
    <AppText variant="small" color={palette.success[600]}>
      {value} doğru
    </AppText>
  );
}

type ResultProps = {
  correct: number;
  total: number;
  stats?: { label: string; value: number }[];
  mistakes?: GameWord[];
  onRestart: () => void;
};

// Oyun sonu: skor, ek istatistikler ve yanlış yapılan kelimeler.
export function GameResult({ correct, total, stats = [], mistakes = [], onRestart }: ResultProps) {
  return (
    <View style={styles.setup}>
      <Card style={styles.score}>
        <AppText style={styles.scoreText} accessibilityLabel={`${total} sorudan ${correct} doğru`}>
          {correct}
          <AppText style={styles.scoreTotal}> / {total}</AppText>
        </AppText>
        <AppText variant="bodyStrong" align="center">
          {scoreMessage(correct, total)}
        </AppText>
      </Card>

      {stats.length ? (
        <View style={styles.stats}>
          {stats.map((stat) => (
            <Card key={stat.label} style={styles.stat}>
              <AppText style={styles.statValue}>{stat.value}</AppText>
              <AppText variant="caption">{stat.label}</AppText>
            </Card>
          ))}
        </View>
      ) : null}

      {mistakes.length ? (
        <View style={styles.block}>
          <AppText variant="bodyStrong">Tekrar etmen gerekenler</AppText>
          <Card style={styles.mistakes}>
            {mistakes.map((item, index) => (
              <View key={`${item.id}-${index}`} style={[styles.mistake, index > 0 && styles.mistakeBorder]}>
                <AppText variant="bodyStrong">{item.word}</AppText>
                <AppText variant="body" color={palette.ink[600]} style={styles.mistakeMeaning} numberOfLines={2}>
                  {item.description}
                </AppText>
              </View>
            ))}
          </Card>
        </View>
      ) : null}

      <View style={styles.row}>
        <Button title="Tekrar oyna" variant="primary" onPress={onRestart} style={styles.flex} />
        <Button title="Kapat" variant="outline" onPress={() => router.back()} style={styles.flex} />
      </View>
    </View>
  );
}

// Web'deki NotEnoughWordsModal: kelime eklemeye ya da hazır pakete yönlendirir. Kelime
// eklenince sayı kendiliğinden güncellenir ve oyun açılır.
export function NotEnoughWords({ game, have }: { game: GameInfo; have: number }) {
  const missing = Math.max(game.minWords - have, 0);
  return (
    <View style={styles.notEnough}>
      <View style={styles.bigIcon}>
        <AppText style={styles.bigIconText}>{game.icon}</AppText>
      </View>
      <AppText variant="title" align="center">
        {missing === 1 ? 'Bir kelime daha ekle' : `${missing} kelime daha ekle`}
      </AppText>
      <AppText variant="body" align="center" color={palette.ink[600]}>
        {game.name} için listende en az {game.minWords} kelime olmalı. Şu an {have} kelimen var.
      </AppText>
      <View style={styles.fullWidth}>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${(have / game.minWords) * 100}%` }]} />
        </View>
        <AppText variant="caption" align="center" style={styles.trackLabel}>
          {have} / {game.minWords} kelime
        </AppText>
      </View>
      <View style={styles.fullWidth}>
        <Button title="Kelime ekle" variant="primary" size="lg" onPress={() => router.push('/kelime-formu')} />
        <Button title="Hazır paketten ekle" variant="outline" size="lg" onPress={() => router.push('/kelime-paketleri')} />
        <AppText variant="caption" align="center">
          Hazır paketlerle tek dokunuşta onlarca kelime ekleyebilirsin.
        </AppText>
      </View>
    </View>
  );
}

// Doğru / yanlış cevap renkleri (seçenek, harf kutucuğu, cevap kutusu).
export const answerColors = {
  right: { backgroundColor: palette.success[50], borderColor: palette.success[500], color: palette.success[600] },
  wrong: { backgroundColor: palette.danger[50], borderColor: palette.danger[500], color: palette.danger[600] },
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  row: { flexDirection: 'row', gap: spacing[3] },
  setup: { gap: spacing[5] },
  block: { gap: spacing[2] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] },
  chip: {
    minWidth: 56,
    minHeight: 44,
    paddingHorizontal: spacing[4],
    borderRadius: 999,
    borderWidth: 1,
    borderColor: palette.ink[200],
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipSelected: { backgroundColor: palette.brand[600], borderColor: palette.brand[600] },
  chipText: { fontFamily: fonts.bold, fontSize: 15, color: palette.ink[700] },
  chipTextSelected: { color: '#FFFFFF' },
  error: { backgroundColor: palette.danger[50], borderRadius: 12, paddingHorizontal: spacing[3], paddingVertical: spacing[2] },
  progress: { gap: 6 },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between' },
  track: { height: 8, borderRadius: 4, backgroundColor: palette.ink[100], overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4, backgroundColor: palette.brand[500] },
  trackLabel: { marginTop: 6 },
  score: { alignItems: 'center', paddingVertical: spacing[6], gap: spacing[2] },
  scoreText: { fontFamily: fonts.extrabold, fontSize: 44, lineHeight: 50, color: palette.brand[600] },
  scoreTotal: { fontFamily: fonts.extrabold, fontSize: 22, color: palette.ink[400] },
  stats: { flexDirection: 'row', gap: spacing[2] },
  stat: { flex: 1, alignItems: 'center', paddingVertical: spacing[3] },
  statValue: { fontFamily: fonts.extrabold, fontSize: 20, lineHeight: 26, color: palette.ink[900] },
  mistakes: { paddingVertical: 0, paddingHorizontal: spacing[4] },
  mistake: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing[3], paddingVertical: spacing[3] },
  mistakeBorder: { borderTopWidth: 1, borderTopColor: palette.ink[100] },
  mistakeMeaning: { flex: 1, textAlign: 'right' },
  notEnough: { alignItems: 'center', gap: spacing[3], paddingTop: spacing[6] },
  bigIcon: {
    width: 64,
    height: 64,
    borderRadius: 18,
    backgroundColor: palette.brand[50],
    alignItems: 'center',
    justifyContent: 'center',
  },
  bigIconText: { fontSize: 32, lineHeight: 40 },
  fullWidth: { alignSelf: 'stretch', gap: spacing[2], marginTop: spacing[2] },
});
