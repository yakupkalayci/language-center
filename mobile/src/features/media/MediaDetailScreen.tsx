import { router, Stack } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Alert as NativeAlert, RefreshControl, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getErrorMessage } from '@/api/errors';
import { useDeleteMediaWord, useMedia, useMediaWords } from '@/api/queries';
import { AppText, Button, IconChip } from '@/components/ui';
import { uniqueById } from '@/features/words/uniqueById';
import { WordCard } from '@/features/words/WordCard';
import { useAuthStore } from '@/store/auth';
import { palette, semantic, spacing } from '@/theme';
import type { MediaWord } from '@/types/api';

// Web'deki MediaDetail: bir dizi/film koleksiyonunun kelimeleri; ekle, düzenle, sil.
export function MediaDetailScreen({ id }: { id: string }) {
  const media = useMedia(id);
  const list = useMediaWords(id);
  const remove = useDeleteMediaWord(id);
  const accent = useAuthStore((s) => s.user?.settings?.accentChoice);
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);

  const words = useMemo(() => uniqueById(list.data?.pages.flatMap((page) => page.words) ?? []), [list.data]);
  const total = list.data?.pages[0]?.pagination.total ?? 0;

  const openAdd = () => router.push({ pathname: '/kelime-formu', params: { koleksiyon: id } });
  const openEdit = useCallback(
    (word: MediaWord) => router.push({ pathname: '/kelime-formu', params: { koleksiyon: id, id: word.id } }),
    [id],
  );
  const confirmDelete = useCallback(
    (word: MediaWord) =>
      NativeAlert.alert('Emin misiniz?', `“${word.word}” kelimesi koleksiyondan silinecek.`, [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () =>
            remove.mutate(word.id, {
              onError: (err) => {
                const { title, description } = getErrorMessage(err);
                NativeAlert.alert(title, description);
              },
            }),
        },
      ]),
    [remove],
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([media.refetch(), list.refetch()]);
    setRefreshing(false);
  };

  const header = (
    <View style={styles.header}>
      <AppText variant="muted" style={styles.flex}>
        {list.data ? `${total} kelime` : ' '}
      </AppText>
      <Button title="Kelime ekle" size="sm" variant="primary" onPress={openAdd} />
    </View>
  );

  let empty = null;
  if (list.isLoading) {
    empty = <ActivityIndicator color={palette.brand[600]} style={styles.loading} />;
  } else if (list.isError || media.isError) {
    empty = (
      <View style={styles.state}>
        <IconChip name="cloud-off" />
        <AppText variant="bodyStrong" color={palette.danger[500]} align="center">
          Koleksiyon yüklenemedi.
        </AppText>
        <Button title="Tekrar dene" size="sm" variant="outline" onPress={onRefresh} />
      </View>
    );
  } else {
    empty = (
      <View style={styles.state}>
        <IconChip name="movie" />
        <AppText variant="muted" align="center">
          Bu koleksiyonda henüz kelime yok. İzlerken duyduğun kelimeleri ekle.
        </AppText>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <Stack.Screen options={{ title: media.data?.title ?? 'Film / Dizi' }} />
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
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + spacing[6] }]}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={palette.brand[600]} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: semantic.bg },
  flex: { flex: 1 },
  content: { paddingHorizontal: spacing[5], paddingTop: spacing[4], gap: spacing[3] },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing[3], marginBottom: spacing[1] },
  loading: { paddingVertical: spacing[10] },
  footer: { paddingVertical: spacing[4] },
  state: { alignItems: 'center', gap: spacing[3], paddingVertical: spacing[10], paddingHorizontal: spacing[4] },
});
