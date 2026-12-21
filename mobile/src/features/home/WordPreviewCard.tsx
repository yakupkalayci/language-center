import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router, type Href } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { useWordPreview } from '@/api/queries';
import type { DateType } from '@/api/words';
import { AppText, Button, Card, IconChip, type IconName } from '@/components/ui';
import { palette, spacing } from '@/theme';

type Props = { title: string; dateType: DateType; href: string; icon: IconName; emptyText: string };

// Web'deki DashboardCard: dönemin son 5 kelimesi ve "Tümü" bağlantısı.
export function WordPreviewCard({ title, dateType, href, icon, emptyText }: Props) {
  const { data, isLoading, isError, refetch } = useWordPreview(dateType);
  const words = data?.words ?? [];

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <IconChip name={icon} size={36} />
          <AppText variant="cardTitle">{title}</AppText>
        </View>
        <Pressable
          onPress={() => router.navigate(href as Href)}
          hitSlop={8}
          accessibilityRole="link"
          accessibilityLabel={`${title}: tümü`}
          style={({ pressed }) => [styles.all, pressed && styles.allPressed]}
        >
          <AppText variant="small" color={palette.brand[600]}>
            Tümü
          </AppText>
          <MaterialIcons name="arrow-forward" size={14} color={palette.brand[600]} />
        </Pressable>
      </View>

      {isLoading ? (
        <ActivityIndicator color={palette.brand[600]} style={styles.state} />
      ) : isError ? (
        <View style={styles.state}>
          <AppText variant="muted" align="center">
            Kelimeler yüklenemedi.
          </AppText>
          <Button title="Tekrar dene" size="sm" variant="secondary" onPress={() => refetch()} />
        </View>
      ) : words.length === 0 ? (
        <AppText variant="muted" style={styles.empty}>
          {emptyText}
        </AppText>
      ) : (
        <View>
          {words.map((word, index) => (
            <View key={word.id} style={[styles.row, index > 0 && styles.rowBorder]}>
              <AppText variant="bodyStrong" numberOfLines={1} style={styles.word}>
                {word.word}
              </AppText>
              <AppText variant="muted" numberOfLines={1} style={styles.meaning}>
                {word.description}
              </AppText>
            </View>
          ))}
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing[4], gap: spacing[3] },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing[3] },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing[3], flexShrink: 1 },
  all: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 32, paddingHorizontal: 12, borderRadius: 999 },
  allPressed: { backgroundColor: palette.brand[50] },
  state: { paddingVertical: spacing[4], gap: spacing[3], alignItems: 'center' },
  empty: { paddingVertical: spacing[2] },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing[3], paddingVertical: 10 },
  rowBorder: { borderTopWidth: 1, borderTopColor: palette.ink[100] },
  word: { flex: 2 },
  meaning: { flex: 3, textAlign: 'right' },
});
