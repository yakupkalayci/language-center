import { StyleSheet, View } from 'react-native';

import { fonts, palette } from '@/theme';

import { AppText } from './AppText';

type Tone = 'brand' | 'accent' | 'success' | 'danger' | 'neutral';

const TONES: Record<Tone, { bg: string; color: string }> = {
  brand: { bg: palette.brand[50], color: palette.brand[700] },
  accent: { bg: palette.accent[50], color: palette.accent[600] },
  success: { bg: palette.success[50], color: palette.success[600] },
  danger: { bg: palette.danger[50], color: palette.danger[600] },
  neutral: { bg: palette.ink[100], color: palette.ink[700] },
};

export function Badge({ label, tone = 'brand' }: { label: string; tone?: Tone }) {
  const t = TONES[tone];
  return (
    <View style={[styles.badge, { backgroundColor: t.bg }]}>
      <AppText style={[styles.text, { color: t.color }]}>{label}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 9999 },
  text: { fontSize: 12, lineHeight: 16, fontFamily: fonts.bold },
});
