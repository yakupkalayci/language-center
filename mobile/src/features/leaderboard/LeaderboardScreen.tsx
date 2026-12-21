import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { ActivityIndicator, RefreshControl, StyleSheet, View } from 'react-native';

import { useLeaderboard } from '@/api/queries';
import { AppText, Button, Card, Screen, SegmentedControl } from '@/components/ui';
import { fonts, gradientDirection, palette, reviewGradient, spacing } from '@/theme';
import type { Leaderboard, LeaderboardEntry, LeaderboardScoring } from '@/types/api';

type Period = 'week' | 'month';

const PERIODS: { value: Period; label: string }[] = [
  { value: 'week', label: 'Son 7 gün' },
  { value: 'month', label: 'Son 30 gün' },
];

const PERIOD_LABELS: Record<Period, string> = { week: 'son 7 gün', month: 'son 30 gün' };

const MEDALS: Record<number, string> = { 1: '🥇', 2: '🥈', 3: '🥉' };

// Web'deki LeaderboardPage: dönem seçimi, kendi sıran, ilk 20 ve puanlama.
export function LeaderboardScreen() {
  const [period, setPeriod] = useState<Period>('week');
  const query = useLeaderboard(period);
  const [refreshing, setRefreshing] = useState(false);
  const data = query.data;

  const onRefresh = async () => {
    setRefreshing(true);
    await query.refetch();
    setRefreshing(false);
  };

  let body;
  if (!data && query.isLoading) {
    body = <ActivityIndicator color={palette.brand[600]} style={styles.loading} />;
  } else if (!data) {
    body = (
      <Card style={styles.center}>
        <AppText variant="bodyStrong" color={palette.danger[500]}>
          Sıralama yüklenemedi.
        </AppText>
        <Button title="Tekrar dene" size="sm" onPress={() => query.refetch()} />
      </Card>
    );
  } else {
    body = (
      <View style={[styles.body, query.isFetching && !refreshing && styles.fetching]}>
        <MyRankCard data={data} periodLabel={PERIOD_LABELS[period]} />
        <Ranking data={data} />
        {data.scoring ? <Scoring scoring={data.scoring} /> : null}
      </View>
    );
  }

  return (
    <Screen
      scroll
      edges={[]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={palette.brand[600]} />}
    >
      <AppText variant="muted">En düzenli kelime ekleyen ve tekrar eden ilk 20 kişi.</AppText>
      <SegmentedControl options={PERIODS} value={period} onChange={setPeriod} />
      {body}
    </Screen>
  );
}

function MyRankCard({ data, periodLabel }: { data: Leaderboard; periodLabel: string }) {
  const me = data.me;
  const hasRank = me?.rank != null;
  return (
    <LinearGradient colors={reviewGradient} {...gradientDirection} style={styles.hero}>
      <View style={styles.bubble} />
      <AppText variant="eyebrow" color={palette.brand[100]}>
        Senin sıran · {periodLabel}
      </AppText>
      {hasRank && me ? (
        <>
          <AppText style={styles.rank} accessibilityLabel={`${data.totalParticipants} kişi arasında ${me.rank}. sıradasın`}>
            {me.rank}.<AppText style={styles.rankOf}> / {data.totalParticipants} kişi</AppText>
          </AppText>
          <AppText variant="body" color={palette.brand[100]}>
            {me.score} puan
          </AppText>
          <View style={styles.stats}>
            <HeroStat label="aktif gün" value={me.activeDays} />
            <HeroStat label="yeni kelime" value={me.wordsAdded} />
            <HeroStat label="tekrar" value={me.wordsReviewed} />
          </View>
        </>
      ) : (
        <>
          <AppText variant="title" color="#FFFFFF">
            Henüz sıralamada değilsin
          </AppText>
          <AppText variant="body" color={palette.brand[100]}>
            Bir kelime ekle ya da günlük tekrarını yap, sıralamaya hemen gir.
          </AppText>
          <Button
            title="Kelime ekle"
            variant="light"
            onPress={() => router.push('/kelime-formu')}
            style={styles.heroButton}
          />
        </>
      )}
      {me && !me.isVisible ? (
        <AppText variant="small" color={palette.brand[100]} style={styles.hidden}>
          Sıralamada gizlisin; diğer kullanıcılar seni listede görmüyor. Bunu Ayarlar&apos;dan değiştirebilirsin.
        </AppText>
      ) : null}
    </LinearGradient>
  );
}

function HeroStat({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.heroStat}>
      <AppText style={styles.heroStatValue}>{value}</AppText>
      <AppText variant="caption" color={palette.brand[100]}>
        {label}
      </AppText>
    </View>
  );
}

function Ranking({ data }: { data: Leaderboard }) {
  const { entries, me } = data;
  if (!entries.length) {
    return (
      <Card style={styles.center}>
        <AppText style={styles.trophy}>🏆</AppText>
        <AppText variant="bodyStrong" align="center">
          Bu dönemde henüz kimse puan almadı
        </AppText>
        <AppText variant="muted" align="center">
          İlk sırayı kapmak için bugün bir kelime ekle.
        </AppText>
      </Card>
    );
  }
  const meInTop = entries.some((entry) => entry.isMe);
  return (
    <Card style={styles.list}>
      {entries.map((entry) => (
        <Row key={`${entry.rank}-${entry.name}-${entry.isMe}`} entry={entry} />
      ))}
      {!meInTop && me?.rank != null ? (
        <>
          <AppText style={styles.gap} align="center" accessibilityElementsHidden importantForAccessibility="no">
            ⋯
          </AppText>
          <Row entry={{ ...me, rank: me.rank }} />
        </>
      ) : null}
    </Card>
  );
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toLocaleUpperCase('tr-TR');

function Row({ entry }: { entry: LeaderboardEntry }) {
  const { rank, name, isMe, score, activeDays, wordsAdded, wordsReviewed } = entry;
  return (
    <View
      style={[styles.row, isMe && styles.rowMe]}
      accessible
      accessibilityLabel={`${rank}. sıra, ${name}${isMe ? ' (sen)' : ''}, ${score} puan. ${activeDays} gün, ${wordsAdded} kelime, ${wordsReviewed} tekrar`}
    >
      <View style={styles.rankCell}>
        {MEDALS[rank] ? (
          <AppText style={styles.medal}>{MEDALS[rank]}</AppText>
        ) : (
          <AppText style={styles.rankNumber}>{rank}</AppText>
        )}
      </View>
      <View style={[styles.avatar, isMe && styles.avatarMe]}>
        <AppText style={[styles.avatarText, isMe && styles.avatarTextMe]}>{initials(name)}</AppText>
      </View>
      <View style={styles.rowMain}>
        <View style={styles.nameRow}>
          <AppText variant="bodyStrong" numberOfLines={1} style={styles.shrink}>
            {name}
          </AppText>
          {isMe ? (
            <View style={styles.youBadge}>
              <AppText style={styles.youText}>Sen</AppText>
            </View>
          ) : null}
        </View>
        <AppText variant="caption" numberOfLines={1}>
          {activeDays} gün · {wordsAdded} kelime · {wordsReviewed} tekrar
        </AppText>
      </View>
      <View style={styles.score}>
        <AppText style={styles.scoreValue}>{score}</AppText>
        <AppText variant="caption">puan</AppText>
      </View>
    </View>
  );
}

function Scoring({ scoring }: { scoring: LeaderboardScoring }) {
  const items = [
    { value: `+${scoring.activeDay}`, label: 'çalıştığın her gün' },
    { value: `+${scoring.wordAdded}`, label: 'her yeni kelime' },
    { value: `+${scoring.wordReviewed}`, label: 'her tekrar' },
  ];
  return (
    <Card style={styles.scoring}>
      <AppText variant="cardTitle">Puanlar nasıl hesaplanır?</AppText>
      <View style={styles.pills}>
        {items.map((item) => (
          <View key={item.label} style={styles.pill}>
            <View style={styles.pillValue}>
              <AppText style={styles.pillValueText}>{item.value}</AppText>
            </View>
            <AppText variant="small" color={palette.ink[700]}>
              {item.label}
            </AppText>
          </View>
        ))}
      </View>
      <AppText variant="caption">
        Düzenlilik en çok puanı getirir. Günde en fazla {scoring.dailyCap} yeni kelime ve {scoring.dailyCap} tekrar
        sayılır. Hazır paketlerden eklenen kelimeler ekleme puanı getirmez, ama tekrar ettikçe puan kazandırır. Listede
        yalnızca adın ve soyadının baş harfi görünür.
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  loading: { paddingVertical: spacing[10] },
  body: { gap: spacing[4] },
  fetching: { opacity: 0.6 },
  center: { alignItems: 'center', gap: spacing[2], paddingVertical: spacing[8] },
  hero: { borderRadius: 24, padding: spacing[5], gap: 4, overflow: 'hidden' },
  bubble: {
    position: 'absolute',
    right: -40,
    top: -40,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  rank: { fontFamily: fonts.extrabold, fontSize: 40, lineHeight: 46, color: '#FFFFFF' },
  rankOf: { fontFamily: fonts.bold, fontSize: 18, color: palette.brand[100] },
  stats: { flexDirection: 'row', gap: spacing[2], marginTop: spacing[3] },
  heroStat: { flex: 1, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 10 },
  heroStatValue: { fontFamily: fonts.extrabold, fontSize: 20, lineHeight: 24, color: '#FFFFFF' },
  heroButton: { alignSelf: 'flex-start', marginTop: spacing[3] },
  hidden: { marginTop: spacing[3] },
  list: { padding: spacing[2], gap: 4 },
  gap: { color: palette.ink[400], fontFamily: fonts.bold, paddingVertical: 2 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[3],
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  rowMe: { backgroundColor: palette.brand[50], borderColor: palette.brand[200] },
  rankCell: { width: 28, alignItems: 'center' },
  medal: { fontSize: 22, lineHeight: 28 },
  rankNumber: { fontFamily: fonts.extrabold, fontSize: 15, color: palette.ink[500] },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: palette.brand[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarMe: { backgroundColor: palette.brand[600] },
  avatarText: { fontFamily: fonts.bold, fontSize: 13, color: palette.brand[700] },
  avatarTextMe: { color: '#FFFFFF' },
  rowMain: { flex: 1, minWidth: 0 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing[2] },
  shrink: { flexShrink: 1 },
  youBadge: { backgroundColor: palette.brand[600], borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  youText: { fontFamily: fonts.extrabold, fontSize: 11, color: '#FFFFFF' },
  score: { alignItems: 'flex-end' },
  scoreValue: { fontFamily: fonts.extrabold, fontSize: 17, lineHeight: 20, color: palette.ink[900] },
  scoring: { gap: spacing[3] },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    backgroundColor: palette.ink[50],
    borderRadius: 999,
    paddingLeft: 6,
    paddingRight: 12,
    paddingVertical: 6,
  },
  pillValue: { backgroundColor: palette.brand[600], borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  pillValueText: { fontFamily: fonts.extrabold, fontSize: 13, color: '#FFFFFF' },
  trophy: { fontSize: 32, lineHeight: 40 },
});
