import { StyleSheet, View } from 'react-native';

import { AppText, IconChip, Screen, type IconName } from '@/components/ui';
import { spacing } from '@/theme';

type Props = {
  icon: IconName;
  title: string;
  // Sayfanın hangi aşamada geleceği (README'deki aşama tablosu).
  phase: number;
  inTabs?: boolean;
};

// Henüz yazılmamış sayfalar için yer tutucu: menüdeki her bağlantı bir ekrana gider.
export function ComingSoon({ icon, title, phase, inTabs = false }: Props) {
  return (
    <Screen inTabs={inTabs} edges={inTabs ? ['top'] : []}>
      <View style={styles.body}>
        <IconChip name={icon} size={64} />
        <AppText variant="title" align="center">
          {title}
        </AppText>
        <AppText variant="muted" align="center">
          Bu sayfa mobil uygulamanın {phase}. aşamasında eklenecek. Şimdilik web sürümünden kullanabilirsin.
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing[3], paddingHorizontal: spacing[4] },
});
