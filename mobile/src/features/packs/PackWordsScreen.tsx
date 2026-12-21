import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Stack } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { PackKind } from '@/api/packs';
import { usePack } from '@/api/queries';
import { AppText, Button } from '@/components/ui';
import { wordTypeLabel } from '@/features/words/wordMeta';
import { fonts, palette, semantic, spacing } from '@/theme';
import type { PackWord } from '@/types/api';

import { useAddPackFlow } from './useAddPack';

const LABELS: Record<PackKind, { added: string; summary: string }> = {
  word: { added: 'Listende', summary: 'listende' },
  media: { added: 'Koleksiyonda', summary: 'koleksiyonunda' },
};

// Web'deki PackWordsModal: paketin kelimeleri, eklenmemiş olanlardan istediklerini seç.
// Kelime paketleri ve dizi/film paketleri aynı ekranı kullanır.
export function PackWordsScreen({ kind, id }: { kind: PackKind; id: string }) {
  const pack = usePack(kind, id);
  const addFlow = useAddPackFlow();
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  const labels = LABELS[kind];

  const words = useMemo(() => pack.data?.words ?? [], [pack.data]);
  const available = useMemo(() => words.filter((w) => !w.isAdded), [words]);
  const allSelected = available.length > 0 && available.every((w) => selected.has(w.word));

  const toggle = (word: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(word)) next.delete(word);
      else next.add(word);
      return next;
    });

  const toggleAll = () => setSelected(allSelected ? new Set() : new Set(available.map((w) => w.word)));

  const add = () => addFlow.run(kind, id, [...selected], { replace: true });

  if (!pack.data) {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: kind === 'media' ? 'Dizi / film paketi' : 'Kelime paketi' }} />
        {pack.isLoading ? (
          <ActivityIndicator color={palette.brand[600]} />
        ) : (
          <>
            <AppText variant="bodyStrong" color={palette.danger[500]}>
              Paket yüklenemedi.
            </AppText>
            <Button title="Tekrar dene" size="sm" onPress={() => pack.refetch()} />
          </>
        )}
      </View>
    );
  }

  const header = (
    <View style={styles.header}>
      <AppText variant="small" color={palette.ink[500]} style={styles.flex}>
        {available.length
          ? `${words.length - available.length} / ${words.length} kelime ${labels.summary}`
          : `Bu paketin tüm kelimeleri ${labels.summary}`}
      </AppText>
      {available.length ? (
        <Button title={allSelected ? 'Seçimi kaldır' : 'Tümünü seç'} variant="ghost" size="sm" onPress={toggleAll} />
      ) : null}
    </View>
  );

  return (
    <View style={styles.root}>
      <Stack.Screen options={{ title: pack.data.title }} />
      <FlatList
        data={words}
        keyExtractor={(item) => item.word}
        ListHeaderComponent={header}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <WordRow
            word={item}
            checked={item.isAdded || selected.has(item.word)}
            addedLabel={labels.added}
            onToggle={() => toggle(item.word)}
          />
        )}
      />
      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, spacing[4]) }]}>
        <Button
          title={selected.size ? `Seçilenleri ekle (${selected.size})` : 'Kelime seç'}
          variant="primary"
          size="lg"
          disabled={!selected.size}
          loading={addFlow.isPending}
          onPress={add}
        />
      </View>
    </View>
  );
}

type RowProps = { word: PackWord; checked: boolean; addedLabel: string; onToggle: () => void };

function WordRow({ word, checked, addedLabel, onToggle }: RowProps) {
  const type = wordTypeLabel(word.type);
  const selected = checked && !word.isAdded;
  return (
    <Pressable
      onPress={onToggle}
      disabled={word.isAdded}
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled: word.isAdded }}
      accessibilityLabel={`${word.word}, ${word.description}${word.isAdded ? `, ${addedLabel}` : ''}`}
      style={[styles.row, selected && styles.rowSelected, word.isAdded && styles.rowAdded]}
    >
      <View style={[styles.box, checked && styles.boxChecked, word.isAdded && styles.boxAdded]}>
        {checked ? <MaterialIcons name="check" size={16} color="#FFFFFF" /> : null}
      </View>
      <View style={styles.flex}>
        <View style={styles.titleRow}>
          <AppText style={styles.word}>{word.word}</AppText>
          {type ? <AppText style={styles.type}>{type.toLocaleUpperCase('tr-TR')}</AppText> : null}
          {word.isAdded ? <AppText style={styles.added}>{addedLabel}</AppText> : null}
        </View>
        <AppText variant="small" color={palette.ink[600]}>
          {word.description}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: semantic.bg },
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing[3], backgroundColor: semantic.bg },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing[3], marginBottom: spacing[1] },
  list: { paddingHorizontal: spacing[5], paddingTop: spacing[2], paddingBottom: spacing[4], gap: spacing[2] },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[3],
    padding: spacing[3],
    borderRadius: 14,
    borderWidth: 1,
    borderColor: palette.ink[100],
    backgroundColor: '#FFFFFF',
  },
  rowSelected: { borderColor: palette.brand[300], backgroundColor: palette.brand[50] },
  rowAdded: { opacity: 0.6 },
  box: {
    width: 22,
    height: 22,
    marginTop: 2,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: palette.ink[300],
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxChecked: { backgroundColor: palette.brand[600], borderColor: palette.brand[600] },
  boxAdded: { backgroundColor: palette.ink[400], borderColor: palette.ink[400] },
  titleRow: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: spacing[2] },
  word: { fontFamily: fonts.extrabold, fontSize: 16, lineHeight: 22, color: palette.ink[900] },
  type: { fontFamily: fonts.bold, fontSize: 11, color: palette.ink[500] },
  added: { fontFamily: fonts.bold, fontSize: 11, color: palette.success[600] },
  footer: {
    paddingHorizontal: spacing[5],
    paddingTop: spacing[3],
    borderTopWidth: 1,
    borderTopColor: palette.ink[100],
    backgroundColor: '#FFFFFF',
  },
});
