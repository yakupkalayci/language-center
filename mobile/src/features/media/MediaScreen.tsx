import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { getErrorMessage } from '@/api/errors';
import { useDeleteMedia, useMediaList, useMediaPacks } from '@/api/queries';
import { AppText, Button, Card, IconChip, Screen } from '@/components/ui';
import { ICONS } from '@/navigation/items';
import { fonts, palette, spacing } from '@/theme';
import type { Media, MediaPack } from '@/types/api';

// Web'deki MediaList + MediaPacksSection: hazır dizi/film paketleri ve kullanıcının koleksiyonları.
export function MediaScreen() {
  const packs = useMediaPacks();
  const list = useMediaList();
  const remove = useDeleteMedia();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([packs.refetch(), list.refetch()]);
    setRefreshing(false);
  };

  const confirmDelete = (media: Media) =>
    Alert.alert('Emin misiniz?', `“${media.title}” koleksiyonu ve içindeki kelimeler silinecek.`, [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: () =>
          remove.mutate(media.id, {
            onError: (err) => {
              const { title, description } = getErrorMessage(err);
              Alert.alert(title, description);
            },
          }),
      },
    ]);

  let collections;
  if (!list.data && list.isLoading) {
    collections = <ActivityIndicator color={palette.brand[600]} style={styles.loading} />;
  } else if (!list.data) {
    collections = (
      <Card style={styles.center}>
        <AppText variant="bodyStrong" color={palette.danger[500]}>
          Koleksiyonlar yüklenemedi.
        </AppText>
        <Button title="Tekrar dene" size="sm" onPress={() => list.refetch()} />
      </Card>
    );
  } else if (!list.data.length) {
    collections = (
      <Card style={styles.center}>
        <IconChip name={ICONS['video-library']} />
        <AppText variant="body" align="center" color={palette.ink[600]}>
          Henüz kendi koleksiyonun yok. Yukarıdan hazır bir paket seç ya da izlediğin yapımı ekleyip kelimelerini
          kaydet.
        </AppText>
      </Card>
    );
  } else {
    collections = list.data.map((media) => (
      <CollectionCard key={media.id} media={media} onDelete={() => confirmDelete(media)} />
    ));
  }

  return (
    <Screen
      scroll
      edges={[]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={palette.brand[600]} />}
    >
      <AppText variant="muted">
        İzlediğin dizi ve filmlerden öğrendiğin kelimeleri yapım yapım sakla.
      </AppText>
      <Button title="Film / dizi ekle" variant="primary" onPress={() => router.push('/koleksiyon-formu')} />

      {packs.data?.length ? <PackStrip packs={packs.data} /> : null}

      <AppText variant="cardTitle">Koleksiyonların</AppText>
      {collections}
    </Screen>
  );
}

function PackStrip({ packs }: { packs: MediaPack[] }) {
  return (
    <View style={styles.packs}>
      <View>
        <AppText variant="cardTitle">Hazır dizi ve film paketleri</AppText>
        <AppText variant="muted">
          İzlediğin yapımı seç, işine yarayacak kelimeleri koleksiyonuna ve günlük tekrarına ekle.
        </AppText>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.strip}
        style={styles.stripBleed}
        snapToInterval={POSTER_WIDTH + spacing[3]}
        decelerationRate="fast"
      >
        {packs.map((pack) => {
          const isComplete = pack.addedCount === pack.wordCount;
          return (
            <Pressable
              key={pack.id}
              onPress={() => router.push({ pathname: '/paket/[id]', params: { id: pack.id, tur: 'media' } })}
              accessibilityRole="button"
              accessibilityLabel={`${pack.title} kelimelerini seç. ${pack.kind}, ${pack.year}, ${pack.wordCount} kelime`}
              style={({ pressed }) => [styles.poster, pressed && styles.pressed]}
            >
              <View style={styles.posterImage}>
                <Image source={pack.poster} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
                {pack.addedCount > 0 ? (
                  <View style={[styles.posterBadge, isComplete && styles.posterBadgeDone]}>
                    <AppText style={[styles.posterBadgeText, isComplete && styles.posterBadgeTextDone]}>
                      {isComplete ? 'Tamamı eklendi' : `${pack.addedCount}/${pack.wordCount}`}
                    </AppText>
                  </View>
                ) : null}
              </View>
              <AppText variant="bodyStrong" numberOfLines={1} style={styles.posterTitle}>
                {pack.title}
              </AppText>
              <AppText variant="caption" numberOfLines={1}>
                {pack.kind} · {pack.year} · {pack.wordCount} kelime
              </AppText>
            </Pressable>
          );
        })}
      </ScrollView>
      <AppText variant="caption" color={palette.ink[400]}>
        Afişler TMDB&apos;den alınmıştır. Örnek cümleler yapımlardan alıntı değildir.
      </AppText>
    </View>
  );
}

function CollectionCard({ media, onDelete }: { media: Media; onDelete: () => void }) {
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/koleksiyon/[id]', params: { id: media.id } })}
      accessibilityRole="button"
      accessibilityLabel={media.title}
      style={({ pressed }) => [styles.collection, pressed && styles.pressed]}
    >
      {media.image ? (
        <Image source={media.image} style={styles.thumb} contentFit="cover" transition={150} />
      ) : (
        <View style={[styles.thumb, styles.thumbEmpty]}>
          <MaterialIcons name="movie" size={24} color={palette.brand[600]} />
        </View>
      )}
      <AppText variant="bodyStrong" numberOfLines={2} style={styles.collectionTitle}>
        {media.title}
      </AppText>
      <Pressable
        onPress={() => router.push({ pathname: '/koleksiyon-formu', params: { id: media.id } })}
        accessibilityRole="button"
        accessibilityLabel={`${media.title}: düzenle`}
        hitSlop={4}
        style={styles.iconButton}
      >
        <MaterialIcons name="edit" size={22} color={palette.ink[500]} />
      </Pressable>
      <Pressable
        onPress={onDelete}
        accessibilityRole="button"
        accessibilityLabel={`${media.title}: sil`}
        hitSlop={4}
        style={styles.iconButton}
      >
        <MaterialIcons name="delete-outline" size={22} color={palette.danger[500]} />
      </Pressable>
    </Pressable>
  );
}

const POSTER_WIDTH = 132;

const styles = StyleSheet.create({
  loading: { paddingVertical: spacing[8] },
  center: { alignItems: 'center', gap: spacing[3], paddingVertical: spacing[6] },
  pressed: { opacity: 0.85 },
  packs: { gap: spacing[3] },
  stripBleed: { marginHorizontal: -spacing[5] },
  strip: { paddingHorizontal: spacing[5], gap: spacing[3] },
  poster: { width: POSTER_WIDTH },
  posterImage: { width: POSTER_WIDTH, aspectRatio: 2 / 3, borderRadius: 14, overflow: 'hidden', backgroundColor: palette.ink[100] },
  posterBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  posterBadgeDone: { backgroundColor: palette.success[600] },
  posterBadgeText: { fontFamily: fonts.extrabold, fontSize: 11, color: palette.ink[700] },
  posterBadgeTextDone: { color: '#FFFFFF' },
  posterTitle: { marginTop: spacing[2] },
  collection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    padding: spacing[3],
    borderRadius: 20,
    borderWidth: 1,
    borderColor: palette.ink[100],
    backgroundColor: '#FFFFFF',
  },
  thumb: { width: 56, height: 56, borderRadius: 12 },
  thumbEmpty: { backgroundColor: palette.brand[50], alignItems: 'center', justifyContent: 'center' },
  collectionTitle: { flex: 1 },
  iconButton: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
