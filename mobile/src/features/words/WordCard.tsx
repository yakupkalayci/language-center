import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Badge, Card, type IconName } from '@/components/ui';
import { fonts, palette, spacing } from '@/theme';
import type { AccentChoice, Word } from '@/types/api';

import { speakWord, wordTypeLabel } from './wordMeta';

type Props = {
  word: Word;
  accent: AccentChoice | undefined;
  onEdit?: (word: Word) => void;
  onDelete?: (word: Word) => void;
  // Öğrendiklerim sayfası: düzenle/sil yerine "öğrenilmedi olarak işaretle".
  onUnlearn?: (word: Word) => void;
  // Kartın altında küçük not (ör. öğrenildiği tarih).
  footnote?: string;
};

// Web'deki mobil kelime kartı: kelime + tür, anlam, sesli dinle; örnek/benzer/not; düzenle/sil.
export const WordCard = memo(function WordCard({ word, accent, onEdit, onDelete, onUnlearn, footnote }: Props) {
  const typeLabel = wordTypeLabel(word.type);
  const hasDetails = !!(word.examples || word.synonyms || word.extraNotes);

  return (
    <Card style={styles.card}>
      <View style={styles.top}>
        <View style={styles.main}>
          <View style={styles.titleRow}>
            <AppText style={styles.word}>{word.word}</AppText>
            {typeLabel ? <Badge label={typeLabel} /> : null}
          </View>
          <AppText variant="body" color={palette.ink[600]}>
            {word.description}
          </AppText>
        </View>
        <IconButton
          icon="volume-up"
          label={`${word.word} kelimesini sesli dinle`}
          color={palette.brand[600]}
          bg={palette.brand[50]}
          onPress={() => speakWord(word.word, accent)}
        />
      </View>

      {hasDetails ? (
        <View style={styles.details}>
          {word.examples ? (
            <AppText variant="small" style={styles.example}>
              “{word.examples}”
            </AppText>
          ) : null}
          {word.synonyms ? <Detail label="Benzer" value={word.synonyms} /> : null}
          {word.extraNotes ? <Detail label="Not" value={word.extraNotes} /> : null}
        </View>
      ) : null}

      <View style={styles.actions}>
        {footnote ? (
          <AppText variant="caption" style={styles.footnote}>
            {footnote}
          </AppText>
        ) : null}
        {onEdit ? (
          <IconButton icon="edit" label={`${word.word}: düzenle`} color={palette.ink[500]} onPress={() => onEdit(word)} />
        ) : null}
        {onDelete ? (
          <IconButton
            icon="delete-outline"
            label={`${word.word}: sil`}
            color={palette.danger[500]}
            onPress={() => onDelete(word)}
          />
        ) : null}
        {onUnlearn ? (
          <IconButton
            icon="replay"
            label={`${word.word}: öğrenilmedi olarak işaretle`}
            color={palette.danger[500]}
            onPress={() => onUnlearn(word)}
          />
        ) : null}
      </View>
    </Card>
  );
});

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <AppText variant="small" color={palette.ink[500]} style={styles.detailText}>
      <AppText variant="small" color={palette.ink[700]} style={styles.detailLabel}>
        {label}:{' '}
      </AppText>
      {value}
    </AppText>
  );
}

type IconButtonProps = { icon: IconName; label: string; color: string; bg?: string; onPress: () => void };

function IconButton({ icon, label, color, bg, onPress }: IconButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={4}
      style={({ pressed }) => [
        styles.iconButton,
        bg ? { backgroundColor: bg } : null,
        pressed && { backgroundColor: palette.ink[100] },
      ]}
    >
      <MaterialIcons name={icon} size={22} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing[4], gap: spacing[3] },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing[3] },
  main: { flex: 1, gap: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: spacing[2] },
  word: { fontFamily: fonts.extrabold, fontSize: 17, lineHeight: 24, color: palette.ink[900] },
  details: { gap: 6, paddingTop: spacing[3], borderTopWidth: 1, borderTopColor: palette.ink[100] },
  example: { color: palette.ink[600], fontFamily: fonts.medium, fontStyle: 'italic' },
  detailText: { fontFamily: fonts.medium },
  detailLabel: { fontFamily: fonts.bold },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing[1],
    marginTop: -spacing[1],
  },
  footnote: { flex: 1 },
  iconButton: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
