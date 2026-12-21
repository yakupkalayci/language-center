import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Alert as NativeAlert, RefreshControl, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { getErrorMessage } from '@/api/errors';
import { useLearnedWords, useMarkUnlearned } from '@/api/queries';
import { AppText, Button, IconChip, SearchField, SegmentedControl } from '@/components/ui';
import { uniqueById } from '@/features/words/uniqueById';
import { WordCard } from '@/features/words/WordCard';
import { useDebouncedValue } from '@/lib/useDebouncedValue';
import { useAuthStore } from '@/store/auth';
import { palette, semantic, spacing } from '@/theme';
import type { Word } from '@/types/api';

import { DailyBarChart } from './DailyBarChart';
import { buildDailySeries, rangeForDays, seriesTotal, type RangeDays } from './series';

const RANGE_OPTIONS: { value: `${RangeDays}`; label: string }[] = [
  { value: '7', label: '7 gün' },
  { value: '30', label: '30 gün' },
  { value: '90', label: '90 gün' },
];

// Web'deki Öğrendiğim Kelimeler sayfası. Tarih seçici yerine mobilde hazır aralıklar
// (varsayılan web'deki gibi son 7 gün); sayfa düğmeleri yerine sonsuz kaydırma.
export function LearnedWordsScreen() {
  const accent = useAuthStore((s) => s.user?.settings?.accentChoice);
  const [days, setDays] = useState<RangeDays>(7);
  const range = useMemo(() => rangeForDays(days), [days]);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim(), 350);
  const list = useLearnedWords(range, debouncedSearch);
  const unlearn = useMarkUnlearned();
  const [refreshing, setRefreshing] = useState(false);

  const learned = useMemo(() => list.data?.pages.flatMap((page) => page.words) ?? [], [list.data]);
  const words = useMemo(() => uniqueById(learned.map((item) => item.word)), [learned]);
  const learnedAt = useMemo(() => new Map(learned.map((item) => [item.word.id, item.learnedAt])), [learned]);
  const firstPage = list.data?.pages[0];
  const series = useMemo(
    () => buildDailySeries(firstPage?.dailyCounts ?? [], range.from, range.to),
    [firstPage?.dailyCounts, range],
  );
  const total = firstPage?.pagination.total;

  const confirmUnlearn = useCallback(
    (word: Word) => {
      NativeAlert.alert(
        'Emin misiniz?',
        `“${word.word}” öğrenilmedi olarak işaretlenecek ve yeniden tekrara girecek.`,
        [
          { text: 'Vazgeç', style: 'cancel' },
          {
            text: 'İşaretle',
            style: 'destructive',
            onPress: () =>
              unlearn.mutate(word.id, {
                onError: (err) => {
                  const { title, description } = getErrorMessage(err);
                  NativeAlert.alert(title, description);
                },
              }),
          },
        ],
      );
    },
    [unlearn],
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await list.refetch();
    setRefreshing(false);
  };

  const hasLearned = seriesTotal(series) > 0;

  const header = (
    <View style={styles.header}>
      <View style={styles.titleText}>
        <AppText variant="pageTitle">Öğrendiğim kelimeler</AppText>
        {total != null && hasLearned ? <AppText variant="muted">{total} kelime</AppText> : null}
      </View>
      <SegmentedControl
        options={RANGE_OPTIONS}
        value={`${days}`}
        onChange={(value) => setDays(Number(value) as RangeDays)}
      />
      {hasLearned ? (
        <>
          {/* Aralık ya da veri değişince çubuk seçimi sıfırlansın. */}
          <DailyBarChart key={`${days}-${seriesTotal(series)}`} points={series} />
          <SearchField
            value={search}
            onChangeText={setSearch}
            placeholder="Öğrendiklerinde ara"
            accessibilityLabel="Öğrendiğin kelimelerde ara"
          />
        </>
      ) : null}
    </View>
  );

  let empty = null;
  if (list.isLoading) {
    empty = <ActivityIndicator color={palette.brand[600]} style={styles.loading} />;
  } else if (list.isError) {
    empty = (
      <State icon="cloud-off" title="Öğrendiğin kelimeler yüklenemedi.">
        <Button title="Tekrar dene" size="sm" variant="outline" onPress={() => list.refetch()} />
      </State>
    );
  } else if (debouncedSearch && hasLearned) {
    empty = (
      <State
        icon="search"
        title={`“${debouncedSearch}” ile eşleşen kelime yok`}
        description="Farklı bir yazım dene ya da kelimenin Türkçe anlamıyla ara."
      >
        <Button title="Aramayı temizle" size="sm" variant="outline" onPress={() => setSearch('')} />
      </State>
    );
  } else {
    empty = (
      <State
        icon="insights"
        title="Bu tarihler arasında öğrenilen kelime yok"
        description="Günlük tekrarı tamamladıkça öğrendiğin kelimeler burada görünecek."
      />
    );
  }

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <FlatList
        data={words}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <WordCard word={item} accent={accent} onUnlearn={confirmUnlearn} footnote={learnedLabel(learnedAt.get(item.id))} />
        )}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        ListFooterComponent={
          list.isFetchingNextPage ? <ActivityIndicator color={palette.brand[600]} style={styles.footer} /> : undefined
        }
        onEndReached={() => {
          if (list.hasNextPage && !list.isFetchingNextPage) list.fetchNextPage();
        }}
        onEndReachedThreshold={0.5}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={palette.brand[600]} />}
      />
    </SafeAreaView>
  );
}

function learnedLabel(iso: string | undefined) {
  if (!iso) return undefined;
  return `${new Date(iso).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })} tarihinde öğrenildi`;
}

type StateProps = {
  icon: 'search' | 'insights' | 'cloud-off';
  title: string;
  description?: string;
  children?: React.ReactNode;
};

function State({ icon, title, description, children }: StateProps) {
  return (
    <View style={styles.state}>
      <IconChip name={icon} />
      <AppText variant="bodyStrong" align="center">
        {title}
      </AppText>
      {description ? (
        <AppText variant="muted" align="center">
          {description}
        </AppText>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: semantic.bg },
  content: { paddingHorizontal: spacing[5], paddingTop: spacing[4], paddingBottom: spacing[6], gap: spacing[3] },
  header: { gap: spacing[4], marginBottom: spacing[1] },
  titleText: { gap: 2 },
  loading: { paddingVertical: spacing[10] },
  footer: { paddingVertical: spacing[4] },
  state: {
    alignItems: 'center',
    gap: spacing[3],
    paddingVertical: spacing[8],
    paddingHorizontal: spacing[4],
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: palette.ink[100],
  },
});
