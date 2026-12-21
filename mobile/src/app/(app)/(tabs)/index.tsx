import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useQueryClient } from '@tanstack/react-query';
import { LinearGradient } from 'expo-linear-gradient';
import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, View } from 'react-native';

import { useDailyReview, useLeaderboard } from '@/api/queries';
import { AppText, Button, Card, IconChip, Screen, type IconName } from '@/components/ui';
import { formatToday, getGreeting, getRankSummary, getReviewSummary } from '@/features/home/summary';
import { WordPreviewCard } from '@/features/home/WordPreviewCard';
import { ICONS } from '@/navigation/items';
import { useAuthStore } from '@/store/auth';
import { fonts, gradientDirection, palette, radii, reviewGradient, spacing } from '@/theme';

const go = (href: string) => router.navigate(href as Href);

// Web'deki DashboardPage ile aynı içerik ve sıra.
const QUICK_ACTIONS: { label: string; icon: IconName; href: string }[] = [
  { label: 'Eşleştirme oyunu', icon: ICONS.videogame, href: '/kelime-oyunlari' },
  { label: 'Öğrendiklerim', icon: ICONS.leaderboard, href: '/ogrenilen-kelimeler' },
  { label: 'Film & dizi', icon: ICONS['video-library'], href: '/film-dizi-video-kelimeleri' },
  { label: 'Ayarlar', icon: ICONS.settings, href: '/ayarlar' },
];

const PREVIEW_CARDS = [
  {
    dateType: 'day',
    title: 'Günün kelimeleri',
    href: '/gunun-kelimeleri',
    icon: ICONS['calendar-day'],
    emptyText: 'Listende henüz kelime yok. İlk kelimeni ekleyerek başla.',
  },
  {
    dateType: 'week',
    title: 'Haftanın kelimeleri',
    href: '/haftanin-kelimeleri',
    icon: ICONS['calendar-week'],
    emptyText: 'Bugün eklediğin kelimeler gün bitiminde buraya aktarılır.',
  },
  {
    dateType: 'month',
    title: 'Ayın kelimeleri',
    href: '/ayin-kelimeleri',
    icon: ICONS['calendar-month'],
    emptyText: 'Bu hafta eklediğin kelimeler hafta bitiminde buraya aktarılır.',
  },
  {
    dateType: '',
    title: 'Tüm kelimeler',
    href: '/kelime-listesi',
    icon: ICONS['menu-book'],
    emptyText: 'Listende henüz kelime yok. İlk kelimeni ekleyerek başla.',
  },
] as const;

export default function HomeScreen() {
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();
  const review = useDailyReview();
  const [refreshing, setRefreshing] = useState(false);

  const summary = getReviewSummary({
    isLoading: review.isLoading,
    pendingCount: review.data?.words.length ?? 0,
    stats: review.data?.stats,
  });
  const hasNoWords = !!review.data?.stats && !review.data.stats.totalWords;

  const onRefresh = async () => {
    setRefreshing(true);
    await queryClient.refetchQueries({ type: 'active' });
    setRefreshing(false);
  };

  const initials = [user?.firstName, user?.lastName]
    .map((part) => part?.trim().charAt(0).toLocaleUpperCase('tr-TR'))
    .filter(Boolean)
    .join('');

  return (
    <Screen
      scroll
      inTabs
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={palette.brand[600]} />}
    >
      <View style={styles.header}>
        <View style={styles.headerText}>
          <AppText variant="small" color={palette.ink[500]}>
            {formatToday()}
          </AppText>
          <AppText variant="pageTitle">
            {getGreeting()}
            {user?.firstName ? `, ${user.firstName}` : ''} 👋
          </AppText>
        </View>
        <Pressable
          onPress={() => go('/profilim')}
          accessibilityRole="button"
          accessibilityLabel="Profilim"
          style={({ pressed }) => [styles.avatar, pressed && styles.avatarPressed]}
        >
          <AppText style={styles.avatarText}>{initials || '?'}</AppText>
        </Pressable>
      </View>

      {/* Günlük çalışma kartı */}
      <LinearGradient colors={reviewGradient} {...gradientDirection} style={styles.review}>
        <View style={[styles.bubble, styles.bubbleTop]} />
        <View style={[styles.bubble, styles.bubbleBottom]} />
        <AppText variant="eyebrow" color={palette.brand[100]}>
          Bugünün tekrarı
        </AppText>
        <AppText variant="title" color="#FFFFFF" style={styles.reviewTitle}>
          {summary.title}
        </AppText>
        <AppText variant="body" color={palette.brand[100]}>
          {summary.description}
        </AppText>
        <View style={styles.reviewActions}>
          {summary.action === 'review' && (
            <Button title="Tekrara başla" variant="light" size="lg" fullWidth onPress={() => go('/gunluk-tekrar')} />
          )}
          {summary.action === 'packs' && (
            <Button title="Hazır paket seç" variant="light" size="lg" fullWidth onPress={() => go('/kelime-paketleri')} />
          )}
          <Button
            title="Kelime ekle"
            size="lg"
            fullWidth
            onPress={() => go('/gunun-kelimeleri')}
            style={styles.glassButton}
            textColor="#FFFFFF"
          />
        </View>
      </LinearGradient>

      <RankTeaser />

      {!hasNoWords && (
        <LinkCard
          icon={ICONS['library-books']}
          title="Hazır kelime paketleri"
          subtitle="Günlük, akademik ve dizi-film paketlerinden istediğin kelimeleri listene ekle."
          cta="Göz at"
          onPress={() => go('/kelime-paketleri')}
        />
      )}

      {/* Hızlı erişim */}
      <View style={styles.grid}>
        {QUICK_ACTIONS.map((action) => (
          <Card key={action.href} onPress={() => go(action.href)} style={styles.quick} accessibilityLabel={action.label}>
            <IconChip name={action.icon} size={36} />
            <AppText variant="small" style={styles.quickLabel} numberOfLines={2}>
              {action.label}
            </AppText>
          </Card>
        ))}
      </View>

      {PREVIEW_CARDS.map((card) => (
        <WordPreviewCard key={card.href} {...card} />
      ))}
    </Screen>
  );
}

// Web'deki RankTeaser: haftalık sıra; hata olursa hiç gösterilmez.
function RankTeaser() {
  const { data, isLoading, isError } = useLeaderboard('week');
  if (isError) return null;
  const { title, subtitle } = getRankSummary(data, isLoading);
  return (
    <LinkCard
      icon={ICONS.trophy}
      iconBg={palette.accent[50]}
      iconColor={palette.accent[600]}
      title={title}
      subtitle={subtitle}
      cta="Gör"
      onPress={() => go('/siralama')}
    />
  );
}

type LinkCardProps = {
  icon: IconName;
  iconBg?: string;
  iconColor?: string;
  title: string;
  subtitle: string;
  cta: string;
  onPress: () => void;
};

function LinkCard({ icon, iconBg, iconColor, title, subtitle, cta, onPress }: LinkCardProps) {
  return (
    <Card onPress={onPress} style={styles.linkCard} accessibilityLabel={`${title}. ${subtitle}`}>
      <IconChip name={icon} bg={iconBg} color={iconColor} />
      <View style={styles.linkText}>
        <AppText variant="bodyStrong" style={styles.linkTitle} numberOfLines={1}>
          {title}
        </AppText>
        <AppText variant="muted" numberOfLines={2}>
          {subtitle}
        </AppText>
      </View>
      <View style={styles.cta}>
        <AppText variant="small" color={palette.brand[600]}>
          {cta}
        </AppText>
        <MaterialIcons name="arrow-forward" size={14} color={palette.brand[600]} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing[3] },
  headerText: { flex: 1, gap: 4 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: palette.brand[600],
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarPressed: { backgroundColor: palette.brand[800] },
  avatarText: { color: '#FFFFFF', fontFamily: fonts.bold, fontSize: 15 },
  review: { borderRadius: radii.xl, padding: spacing[6], gap: spacing[2], overflow: 'hidden' },
  bubble: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.08)' },
  bubbleTop: { width: 180, height: 180, right: -40, top: -40 },
  bubbleBottom: { width: 140, height: 140, right: 60, bottom: -60 },
  reviewTitle: { fontSize: 24, lineHeight: 30 },
  reviewActions: { marginTop: spacing[4], gap: spacing[3] },
  glassButton: { backgroundColor: 'rgba(255,255,255,0.18)', borderColor: 'transparent' },
  linkCard: { flexDirection: 'row', alignItems: 'center', gap: spacing[4], padding: spacing[4] },
  linkText: { flex: 1, gap: 2 },
  linkTitle: { fontFamily: fonts.extrabold },
  cta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[3] },
  quick: {
    flexBasis: '47%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    // Dar ekranda "Öğrendiklerim" tek satıra sığsın diye kompakt.
    gap: 10,
    padding: spacing[3],
  },
  quickLabel: { flex: 1, color: palette.ink[900], fontFamily: fonts.bold },
});
