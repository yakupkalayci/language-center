import type { ReactNode } from 'react';
import { Text, type TextProps } from 'react-native';

import { textVariants, type TextVariant } from '@/theme';

type Props = TextProps & {
  variant?: TextVariant;
  color?: string;
  align?: 'left' | 'center' | 'right';
};

// textTransform: 'uppercase' cihaz diline bakmadan çevirir ("Senin" → "SENIN"); Türkçe kuralla
// (i → İ) büyük harfe çevirmek için metin önceden dönüştürülür.
const upperTr = (node: ReactNode): ReactNode =>
  typeof node === 'string' ? node.toLocaleUpperCase('tr-TR') : Array.isArray(node) ? node.map(upperTr) : node;

export function AppText({ variant = 'body', color, align, style, children, ...rest }: Props) {
  return (
    <Text
      style={[textVariants[variant], color ? { color } : null, align ? { textAlign: align } : null, style]}
      {...rest}
    >
      {variant === 'eyebrow' ? upperTr(children) : children}
    </Text>
  );
}
