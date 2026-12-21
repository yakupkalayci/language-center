import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, View } from 'react-native';

import { useWordTotal } from '@/api/queries';
import { AppText, Screen } from '@/components/ui';
import { palette, spacing } from '@/theme';

import { GAMES, type GameInfo } from './catalog';

// Web'deki WordGamesPage: oyun kartları. Kelimesi yetmeyen oyunda kart yine açılır; oyun ekranı
// kelime ekleme / hazır paket yönlendirmesini gösterir.
export function GamesScreen() {
  const total = useWordTotal();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await total.refetch();
    setRefreshing(false);
  };

  return (
    <Screen
      scroll
      inTabs
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={palette.brand[600]} />}
    >
      <View style={styles.header}>
        <AppText variant="pageTitle">Kelime oyunları</AppText>
        <AppText variant="muted">Kelimelerini oynayarak pekiştir. Her oyun tüm listenden rastgele kelime seçer.</AppText>
      </View>
      {GAMES.map((game) => (
        <GameCard key={game.id} game={game} locked={total.data != null && total.data < game.minWords} />
      ))}
    </Screen>
  );
}

function GameCard({ game, locked }: { game: GameInfo; locked: boolean }) {
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/oyun/[id]', params: { id: game.id } })}
      accessibilityRole="button"
      accessibilityLabel={`${game.name}. ${game.description} En az ${game.minWords} kelime.`}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.icon}>
        <AppText style={styles.iconText}>{game.icon}</AppText>
      </View>
      <View style={styles.body}>
        <AppText variant="cardTitle">{game.name}</AppText>
        <AppText variant="small" color={palette.ink[600]}>
          {game.description}
        </AppText>
        <AppText variant="caption" color={locked ? palette.warning[500] : undefined}>
          En az {game.minWords} kelime{locked ? ' · kelimen yetmiyor' : ''}
        </AppText>
      </View>
      <MaterialIcons name="chevron-right" size={24} color={palette.ink[400]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing[1] },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
    padding: spacing[4],
    borderRadius: 20,
    borderWidth: 1,
    borderColor: palette.ink[100],
    backgroundColor: '#FFFFFF',
  },
  cardPressed: { backgroundColor: palette.ink[50] },
  icon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: palette.brand[50],
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: { fontSize: 26, lineHeight: 32 },
  body: { flex: 1, gap: 2 },
});
