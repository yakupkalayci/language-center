import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { AppText, Button } from '@/components/ui';
import { palette, spacing } from '@/theme';

type Props = { loading: boolean; disabled?: boolean; onPress: () => void };

// "veya" ayracı ve Google düğmesi (Google marka kuralları: renkli "G", beyaz zemin).
export function GoogleSignInButton({ loading, disabled, onPress }: Props) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.divider}>
        <View style={styles.line} />
        <AppText variant="small" color={palette.ink[500]}>
          veya
        </AppText>
        <View style={styles.line} />
      </View>
      <Button
        title="Google ile devam et"
        variant="outline"
        size="lg"
        fullWidth
        loading={loading}
        disabled={disabled}
        leftIcon={<Image source={require('../../../assets/google-g.svg')} style={styles.logo} />}
        onPress={onPress}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing[4] },
  divider: { flexDirection: 'row', alignItems: 'center', gap: spacing[3] },
  line: { flex: 1, height: 1, backgroundColor: palette.ink[200] },
  logo: { width: 20, height: 20 },
});
