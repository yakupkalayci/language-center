import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

import { palette, sizes } from '@/theme';

export type IconName = ComponentProps<typeof MaterialIcons>['name'];

type Props = {
  name: IconName;
  size?: number;
  bg?: string;
  color?: string;
};

// Web'deki layerStyle="iconChip": 44×44, 14 radius, brand.50 zemin.
export function IconChip({ name, size = sizes.touchTarget, bg = palette.brand[50], color = palette.brand[600] }: Props) {
  return (
    <View style={[styles.chip, { width: size, height: size, backgroundColor: bg }]}>
      <MaterialIcons name={name} size={Math.round(size * 0.5)} color={color} />
    </View>
  );
}

const styles = StyleSheet.create({
  chip: { borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
