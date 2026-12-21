import type { TextStyle, ViewStyle } from 'react-native';

// Tek kaynak: web istemcisinin token dosyası (bkz. DESIGN.md, metro.config.js).
import {
  gradients,
  palette,
  radii,
  semantic,
  shadows as cssShadows,
  sizes,
  spacing,
  typography,
} from '../../../client/src/theme/tokens';

export { gradients, palette, radii, semantic, sizes, spacing };

// useFonts ile yüklenen aile adları (src/theme/fonts.ts).
export const fonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
} as const;

const scale = typography.scale;
const size = (key: keyof typeof scale, fontFamily: string, extra: TextStyle = {}): TextStyle => ({
  fontSize: scale[key][0],
  lineHeight: scale[key][1],
  fontFamily,
  color: semantic.text,
  ...extra,
});

// DESIGN.md "Tipografi" tablosunun mobil karşılığı. letterSpacing px cinsinden (em × fontSize).
export const textVariants = {
  display: size('h1', fonts.extrabold, { letterSpacing: -0.035 * 44 }),
  pageTitle: size('h3', fonts.extrabold, { letterSpacing: -0.02 * 24 }),
  title: size('title', fonts.extrabold),
  cardTitle: { ...size('body', fonts.extrabold), fontSize: 17 },
  lead: size('lead', fonts.medium),
  body: size('body', fonts.regular),
  bodyStrong: size('body', fonts.semibold),
  small: size('small', fonts.semibold),
  muted: size('small', fonts.medium, { color: semantic.textMuted }),
  caption: size('caption', fonts.semibold, { color: semantic.textMuted }),
  eyebrow: {
    fontSize: 13,
    lineHeight: 16,
    fontFamily: fonts.bold,
    letterSpacing: 0.08 * 13,
    textTransform: 'uppercase',
    color: palette.brand[600],
  },
} satisfies Record<string, TextStyle>;

export type TextVariant = keyof typeof textVariants;

// RN 0.76+ CSS boxShadow destekliyor; web ile aynı değerler kullanılır.
export const shadows = {
  sm: { boxShadow: cssShadows.sm },
  md: { boxShadow: cssShadows.md },
  lg: { boxShadow: cssShadows.lg },
} satisfies Record<string, ViewStyle>;

// LinearGradient için 135° = sol üstten sağ alta.
export const gradientDirection = { start: { x: 0, y: 0 }, end: { x: 1, y: 1 } } as const;

// "Bugünün tekrarı" kartı: brand.700 → brand.500 → accent.400 (DESIGN.md).
export const reviewGradient = [palette.brand[700], palette.brand[500], palette.accent[400]] as const;

export const theme = { palette, semantic, gradients, spacing, radii, sizes, fonts, textVariants, shadows };
export default theme;
