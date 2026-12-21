import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import type { TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, type IconName } from '@/components/ui';
import { fonts, palette } from '@/theme';

// TabTrigger asChild bu bileşene isFocused ve onPress verir; ref gerekmiyor.
type Props = Omit<TabTriggerSlotProps, 'ref'> & {
  icon: IconName;
  label: string;
};

// Web'deki TabButton: etkin sekmede ikon brand.50 hap zeminde, etiket kalın.
export function TabButton({ icon, label, isFocused, ...props }: Props) {
  const color = isFocused ? palette.brand[600] : palette.ink[400];

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!isFocused }}
      {...props}
      style={styles.button}
    >
      <View style={[styles.pill, isFocused && styles.pillActive]}>
        <MaterialIcons name={icon} size={22} color={color} />
      </View>
      <AppText style={[styles.label, { color, fontFamily: isFocused ? fonts.bold : fonts.semibold }]}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { flex: 1, height: 56, alignItems: 'center', justifyContent: 'center', gap: 4 },
  pill: { width: 52, height: 30, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  pillActive: { backgroundColor: palette.brand[50] },
  label: { fontSize: 11, lineHeight: 13 },
});
