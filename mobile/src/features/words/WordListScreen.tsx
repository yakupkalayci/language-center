import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Alert as NativeAlert, RefreshControl, StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { useDeleteWord, useWordList } from '@/api/queries';
import { getErrorMessage } from '@/api/errors';
import type { DateType } from '@/api/words';
import { AppText, Button, IconChip, SearchField } from '@/components/ui';
import { useDebouncedValue } from '@/lib/useDebouncedValue';
import { useAuthStore } from '@/store/auth';
import { palette, semantic, spacing } from '@/theme';
import type { Word } from '@/types/api';

import { uniqueById } from './uniqueById';
import { WordCard } from './WordCard';

const SEARCH_DEBOUNCE_MS = 350; // web ile aynı

// Web'deki WordList boş durum metinleri.
const EMPTY_TEXT: Record<DateType, string> = {
  day: 'Listende henüz kelime yok. İlk kelimeni ekleyerek başla.',
  week: 'Bugün eklediğin kelimeler gün bitiminde buraya aktarılır.',
  month: 'Bu hafta eklediğin kelimeler hafta bitiminde buraya aktarılır.',
  '': 'Listende henüz kelime yok. İlk kelimeni ekleyerek başla.',
};

type Props = {
  dateType: DateType;
  // Sekme ekranında başlık sayfanın içinde; menüden açılanlarda yerel başlıkta.
  title?: string;
  inTabs?: boolean;
};

// Tüm / günün / haftanın / ayın kelimeleri ekranlarının ortak gövdesi (web'deki WordListScreen).
export function WordListScreen({ dateType, title, inTabs = false }: Props) {
  const insets = useSafeAreaInsets();
  const accent = useAuthStore((s) => s.user?.settings?.accentChoice);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search.trim(), SEARCH_DEBOUNCE_MS);
  const list = useWordList(dateType, debouncedSearch);
  const deleteMutation = useDeleteWord();
  const [refreshing, setRefreshing] = useState(false);

  const words = useMemo(() => uniqueById(list.data?.pages.flatMap((page) => page.words) ?? []), [list.data]);
  const total = list.data?.pages[0]?.pagination.total;

  const openAdd = useCallback(() => router.push('/kelime-formu'), []);
  const openEdit = useCallback(
    (word: Word) => router.push({ pathname: '/kelime-formu', params: { id: word.id } }),
    [],
  );
  const confirmDelete = useCallback(
    (word: Word) => {
      NativeAlert.alert('Emin misiniz?', `“${word.word}” kelimesi silinecek.`, [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () =>
            deleteMutation.mutate(word.id, {
              onError: (err) => {
                const { title: errTitle, description } = getErrorMessage(err);
                NativeAlert.alert(errTitle, description);
              },
            }),
        },
      ]);
    },
    [deleteMutation],
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await list.refetch();
    setRefreshing(false);
  };

  const header = (
    <View style={styles.header}>
      {title ? (
        <View style={styles.titleRow}>
          <View style={styles.titleText}>
            <AppText variant="pageTitle">{title}</AppText>
            {total != null ? <AppText variant="muted">{total} kelime</AppText> : null}
          </View>
          <AddButton onPress={openAdd} />
        </View>
      ) : (
        <View style={styles.toolbar}>
          <AppText variant="muted" style={styles.count}>
            {total != null ? `${total} kelime` : ' '}
          </AppText>
          <AddButton onPress={openAdd} />
        </View>
      )}
      <SearchField
        value={search}
        onChangeText={setSearch}
        placeholder="Kelime, anlam ya da benzer kelime ara"
        accessibilityLabel="Kelimelerde ara"
      />
    </View>
  );

  let empty = null;
  if (list.isLoading) {
    empty = <ActivityIndicator color={palette.brand[600]} style={styles.loading} />;
  } else if (list.isError) {
    empty = (
      <State icon="cloud-off" title="Kelimeler yüklenemedi." tone="danger">
        <Button title="Tekrar dene" size="sm" variant="outline" onPress={() => list.refetch()} />
      </State>
    );
  } else if (debouncedSearch) {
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
      <State icon="menu-book" description={EMPTY_TEXT[dateType]}>
        {dateType === 'day' || dateType === '' ? (
          <Button title="Kelime ekle" size="sm" variant="primary" onPress={openAdd} />
        ) : null}
      </State>
    );
  }

  return (
    <SafeAreaView style={styles.root} edges={inTabs ? ['top'] : []}>
      <FlatList
        data={words}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <WordCard word={item} accent={accent} onEdit={openEdit} onDelete={confirmDelete} />}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        ListFooterComponent={
          list.isFetchingNextPage ? <ActivityIndicator color={palette.brand[600]} style={styles.footer} /> : undefined
        }
        onEndReached={() => {
          if (list.hasNextPage && !list.isFetchingNextPage) list.fetchNextPage();
        }}
        onEndReachedThreshold={0.5}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: inTabs ? spacing[6] : insets.bottom + spacing[6] },
        ]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={palette.brand[600]} />}
      />
    </SafeAreaView>
  );
}

function AddButton({ onPress }: { onPress: () => void }) {
  return (
    <Button
      title="Ekle"
      size="sm"
      variant="primary"
      onPress={onPress}
      accessibilityLabel="Kelime ekle"
      leftIcon={<MaterialIcons name="add" size={18} color="#FFFFFF" />}
    />
  );
}

type StateProps = {
  icon: 'search' | 'menu-book' | 'cloud-off';
  title?: string;
  description?: string;
  tone?: 'danger';
  children?: React.ReactNode;
};

function State({ icon, title, description, tone, children }: StateProps) {
  return (
    <View style={styles.state}>
      <IconChip name={icon} />
      {title ? (
        <AppText variant="bodyStrong" align="center" color={tone === 'danger' ? palette.danger[500] : undefined}>
          {title}
        </AppText>
      ) : null}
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
  content: { paddingHorizontal: spacing[5], paddingTop: spacing[4], gap: spacing[3] },
  header: { gap: spacing[4], marginBottom: spacing[1] },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing[3] },
  titleText: { flex: 1, gap: 2 },
  toolbar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  count: { flex: 1 },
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
