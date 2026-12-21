import { Pressable, StyleSheet, View } from 'react-native';

import { fonts, palette, shadows } from '@/theme';

import { AppText } from './AppText';

type Option<T extends string> = { value: T; label: string };

type Props<T extends string> = {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
};

// Web'deki giriş/kayıt sekmeleri: ink.100 zemin üzerinde beyaz seçili hap.
export function SegmentedControl<T extends string>({ options, value, onChange }: Props<T>) {
  return (
    <View style={styles.track} accessibilityRole="tablist">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={[styles.item, selected && styles.selected]}
          >
            <AppText style={[styles.label, { color: selected ? palette.ink[900] : palette.ink[500] }]}>
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', backgroundColor: palette.ink[100], borderRadius: 9999, padding: 4 },
  item: { flex: 1, height: 40, borderRadius: 9999, alignItems: 'center', justifyContent: 'center' },
  selected: { backgroundColor: '#FFFFFF', ...shadows.sm },
  label: { fontSize: 14, fontFamily: fonts.bold },
});
