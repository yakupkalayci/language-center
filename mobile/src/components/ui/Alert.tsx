import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { StyleSheet, View } from 'react-native';

import { palette, radii, spacing } from '@/theme';

import { AppText } from './AppText';

type Tone = 'danger' | 'success';

const TONES = {
  danger: { bg: palette.danger[50], fg: palette.danger[600], icon: 'error-outline' as const },
  success: { bg: palette.success[50], fg: palette.success[600], icon: 'check-circle-outline' as const },
};

// Formlarda sunucu hatasını göstermek için satır içi uyarı kutusu.
export function Alert({ title, description, tone = 'danger' }: { title: string; description?: string; tone?: Tone }) {
  const t = TONES[tone];
  return (
    <View style={[styles.box, { backgroundColor: t.bg }]} accessibilityRole="alert" accessibilityLiveRegion="polite">
      <MaterialIcons name={t.icon} size={20} color={t.fg} style={styles.icon} />
      <View style={styles.text}>
        <AppText variant="small" color={t.fg}>
          {title}
        </AppText>
        {description ? (
          <AppText variant="caption" color={t.fg}>
            {description}
          </AppText>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', gap: spacing[3], padding: spacing[3], borderRadius: radii.md },
  icon: { marginTop: 1 },
  text: { flex: 1, gap: 2 },
});
