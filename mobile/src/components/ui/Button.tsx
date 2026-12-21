import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View, type PressableProps, type ViewStyle } from 'react-native';

import { fonts, palette } from '@/theme';

import { AppText } from './AppText';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'light' | 'danger' | 'accent' | 'success';
export type ButtonSize = 'sm' | 'md' | 'lg';

type VariantStyle = { bg: string; pressedBg: string; color: string; border?: string };

// Web'deki Chakra buton varyantlarının (client/src/theme/components/button.js) birebir karşılığı.
const VARIANTS: Record<ButtonVariant, VariantStyle> = {
  primary: { bg: palette.brand[600], pressedBg: palette.brand[800], color: '#FFFFFF' },
  accent: { bg: palette.accent[500], pressedBg: palette.accent[700], color: '#FFFFFF' },
  danger: { bg: palette.danger[500], pressedBg: palette.danger[600], color: '#FFFFFF' },
  // Web'de varyant değil, oyundaki "Doğru" düğmesinde elle verilen success.500 / 600.
  success: { bg: palette.success[500], pressedBg: palette.success[600], color: '#FFFFFF' },
  secondary: { bg: palette.brand[50], pressedBg: palette.brand[200], color: palette.brand[700] },
  outline: { bg: '#FFFFFF', pressedBg: palette.ink[50], color: palette.ink[900], border: palette.ink[200] },
  ghost: { bg: 'transparent', pressedBg: palette.ink[200], color: palette.ink[700] },
  light: { bg: '#FFFFFF', pressedBg: palette.brand[50], color: palette.brand[700] },
};

const SIZES: Record<ButtonSize, { height: number; paddingHorizontal: number; fontSize: number }> = {
  sm: { height: 36, paddingHorizontal: 16, fontSize: 14 },
  md: { height: 44, paddingHorizontal: 20, fontSize: 15 },
  lg: { height: 52, paddingHorizontal: 28, fontSize: 16 },
};

type Props = Omit<PressableProps, 'children' | 'style'> & {
  title: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  style?: ViewStyle;
  // Varyantın yazı rengini ezer (ör. web'deki kırmızı yazılı "Çıkış yap" outline düğmesi).
  textColor?: string;
};

export function Button({
  title,
  variant = 'outline',
  size = 'md',
  loading = false,
  fullWidth = false,
  disabled,
  leftIcon,
  rightIcon,
  style,
  textColor,
  ...rest
}: Props) {
  const v = VARIANTS[variant];
  const color = textColor ?? v.color;
  const s = SIZES[size];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!isDisabled, busy: loading }}
      disabled={isDisabled}
      // sm buton 36 px; dokunma alanı yine de 44 px olsun.
      hitSlop={size === 'sm' ? 4 : undefined}
      style={({ pressed }) => [
        styles.base,
        {
          height: s.height,
          paddingHorizontal: s.paddingHorizontal,
          backgroundColor: pressed ? v.pressedBg : v.bg,
          borderColor: v.border ?? 'transparent',
        },
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        style,
      ]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={color} />
      ) : (
        <View style={styles.content}>
          {leftIcon}
          <AppText style={[styles.label, { color, fontSize: s.fontSize }]} numberOfLines={1}>
            {title}
          </AppText>
          {rightIcon}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 9999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  fullWidth: { alignSelf: 'stretch' },
  disabled: { opacity: 0.5 },
  content: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { fontFamily: fonts.bold, letterSpacing: -0.15 },
});
