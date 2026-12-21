import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Card } from '@/components/ui';
import { fonts, palette, spacing } from '@/theme';

import { seriesTotal, type SeriesPoint } from './series';

const CHART_HEIGHT = 150;
// Bu kadar çubuğa kadar sayılar çubukların üstünde yazılır; fazlası okunmaz, dokununca görünür.
const MAX_INLINE_COUNTS = 14;
const AXIS_LABELS = 4;

// Web'deki recharts çubuk grafiğinin mobil karşılığı. Ek bir native paket gerektirmesin diye
// çubuklar düz View; bir çubuğa dokununca o günün tarihi ve sayısı başlıkta görünür.
export function DailyBarChart({ points }: { points: SeriesPoint[] }) {
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const total = seriesTotal(points);
  const max = Math.max(1, ...points.map((p) => p.count));
  const selected = points.find((p) => p.key === selectedKey);
  const showCounts = points.length <= MAX_INLINE_COUNTS;
  const labelEvery = Math.max(1, Math.ceil(points.length / AXIS_LABELS));
  const busiest = points.reduce<SeriesPoint | null>((best, p) => (p.count > (best?.count ?? 0) ? p : best), null);

  return (
    <Card style={styles.card}>
      <View style={styles.summary} accessibilityLiveRegion="polite">
        <AppText variant="caption">{selected ? selected.label : `Son ${points.length} gün`}</AppText>
        <AppText style={styles.total}>
          {selected ? selected.count : total} <AppText variant="muted">kelime öğrendin</AppText>
        </AppText>
      </View>

      <View
        style={styles.plot}
        accessible
        accessibilityRole="image"
        accessibilityLabel={
          `Son ${points.length} günde ${total} kelime öğrenildi.` +
          (busiest ? ` En çok ${busiest.label}: ${busiest.count} kelime.` : '')
        }
      >
        <View style={[styles.gridLine, { top: 0 }]} />
        <View style={[styles.gridLine, { top: CHART_HEIGHT / 2 }]} />
        {points.map((point) => {
          const isSelected = point.key === selectedKey;
          const height = point.count ? Math.max(4, (point.count / max) * CHART_HEIGHT) : 0;
          return (
            <Pressable
              key={point.key}
              style={styles.slot}
              onPress={() => setSelectedKey(isSelected ? null : point.key)}
              importantForAccessibility="no"
            >
              {showCounts && point.count ? (
                <AppText style={styles.count} numberOfLines={1}>
                  {point.count}
                </AppText>
              ) : null}
              <View
                style={[
                  styles.bar,
                  { height, borderRadius: points.length > 30 ? 2 : 6 },
                  isSelected && styles.barSelected,
                  selectedKey && !isSelected && styles.barDimmed,
                ]}
              />
            </Pressable>
          );
        })}
        <View style={[styles.gridLine, styles.baseline]} />
      </View>

      <View style={styles.axis} importantForAccessibility="no-hide-descendants">
        {points.map((point, i) => (
          <View key={point.key} style={styles.axisSlot}>
            {i % labelEvery === 0 ? (
              <AppText variant="caption" numberOfLines={1} style={styles.axisLabel}>
                {point.label}
              </AppText>
            ) : null}
          </View>
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing[4], gap: spacing[3] },
  summary: { gap: 2 },
  total: { fontFamily: fonts.extrabold, fontSize: 24, lineHeight: 30, color: palette.ink[900] },
  plot: { height: CHART_HEIGHT + 18, flexDirection: 'row', alignItems: 'flex-end', gap: 2 },
  gridLine: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: palette.ink[100] },
  baseline: { bottom: 0, backgroundColor: palette.ink[200] },
  slot: { flex: 1, height: '100%', justifyContent: 'flex-end', alignItems: 'center' },
  count: { fontFamily: fonts.bold, fontSize: 11, lineHeight: 16, color: palette.ink[500] },
  bar: { width: '80%', maxWidth: 32, backgroundColor: palette.brand[500] },
  barSelected: { backgroundColor: palette.brand[700] },
  barDimmed: { opacity: 0.4 },
  axis: { flexDirection: 'row', gap: 2 },
  // Etiket, çubuğundan başlayıp sağa taşabilir (dar çubuklarda kırpılmasın).
  axisSlot: { flex: 1, overflow: 'visible' },
  axisLabel: { width: 60 },
});
