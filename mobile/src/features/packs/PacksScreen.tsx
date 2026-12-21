import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, RefreshControl, StyleSheet, View } from 'react-native';

import { useWordPacks, useWordTotal } from '@/api/queries';
import { AppText, Badge, Button, Card, IconChip, Screen } from '@/components/ui';
import { ICONS } from '@/navigation/items';
import { palette, spacing } from '@/theme';
import type { WordPack } from '@/types/api';

import { useAddPackFlow } from './useAddPack';

// Web'deki WordPacksPage: paketin tamamını ya da seçilen kelimeleri listeye ekle.
export function PacksScreen() {
  const packs = useWordPacks();
  // Paket eklendikten sonra "ilk kelimeler mi?" kararı için önbellekte dursun.
  useWordTotal();
  const addFlow = useAddPackFlow();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await packs.refetch();
    setRefreshing(false);
  };

  let body;
  if (!packs.data && packs.isLoading) {
    body = <ActivityIndicator color={palette.brand[600]} style={styles.loading} />;
  } else if (!packs.data) {
    body = (
      <Card style={styles.center}>
        <AppText variant="bodyStrong" color={palette.danger[500]}>
          Paketler yüklenemedi.
        </AppText>
        <Button title="Tekrar dene" size="sm" onPress={() => packs.refetch()} />
      </Card>
    );
  } else {
    body = packs.data.map((pack) => (
      <PackCard
        key={pack.id}
        pack={pack}
        isAdding={addFlow.pendingId === pack.id}
        disabled={addFlow.isPending}
        onAdd={() => addFlow.run('word', pack.id)}
      />
    ));
  }

  return (
    <Screen
      scroll
      edges={[]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={palette.brand[600]} />}
    >
      <AppText variant="muted">
        Paketin tamamını ya da yalnızca istediğin kelimeleri listene ekle. Kelimeler anlamı, örnek cümlesi ve eş
        anlamlılarıyla eklenir; her gün birkaçı tekrarına gelir. Listende olanlar tekrar eklenmez.
      </AppText>
      {body}
    </Screen>
  );
}

type CardProps = { pack: WordPack; isAdding: boolean; disabled: boolean; onAdd: () => void };

function PackCard({ pack, isAdding, disabled, onAdd }: CardProps) {
  const remaining = pack.wordCount - pack.addedCount;
  const isComplete = remaining === 0;
  const isPartial = pack.addedCount > 0 && !isComplete;
  const addTitle = isComplete
    ? 'Listende ✓'
    : isPartial
      ? `Kalan ${remaining} kelimeyi ekle`
      : `Tümünü ekle (${pack.wordCount})`;

  return (
    <Card style={styles.card}>
      <View style={styles.top}>
        <IconChip name={ICONS['library-books']} />
        <Badge label={pack.level} />
      </View>
      <View style={styles.text}>
        <AppText variant="cardTitle">{pack.title}</AppText>
        <AppText variant="muted">{pack.description}</AppText>
      </View>
      <View style={styles.preview}>
        {pack.preview.map((word) => (
          <View key={word} style={styles.chip}>
            <AppText variant="small" color={palette.ink[700]}>
              {word}
            </AppText>
          </View>
        ))}
        <AppText variant="small" color={palette.ink[500]} style={styles.more}>
          +{pack.wordCount - pack.preview.length} kelime
        </AppText>
      </View>
      <View style={styles.actions}>
        <Button
          title={isAdding ? 'Ekleniyor' : addTitle}
          variant={isComplete ? 'outline' : 'primary'}
          disabled={isComplete || disabled}
          loading={isAdding}
          onPress={onAdd}
        />
        <Button
          title={isComplete ? 'Kelimeleri gör' : 'Kelimeleri seç'}
          variant="outline"
          onPress={() => router.push({ pathname: '/paket/[id]', params: { id: pack.id, tur: 'word' } })}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  loading: { paddingVertical: spacing[10] },
  center: { alignItems: 'center', gap: spacing[3], paddingVertical: spacing[8] },
  card: { gap: spacing[4] },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  text: { gap: spacing[1] },
  preview: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] },
  chip: { backgroundColor: palette.ink[50], borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  more: { paddingVertical: 4 },
  // Uzun düğme metinleri ("Kalan 49 kelimeyi ekle") yarım genişliğe sığmıyor: alt alta.
  actions: { gap: spacing[2] },
});
