import { useState, type ComponentRef, type ReactNode, type Ref } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { fonts, palette, radii, sizes } from '@/theme';

import { AppText } from './AppText';

type Props = TextInputProps & {
  // React 19: ref sıradan bir prop; forwardRef gerekmez.
  ref?: Ref<ComponentRef<typeof TextInput>>;
  label?: string;
  error?: string;
  hint?: string;
  /** Alanın sağ içinde gösterilir (ör. şifreyi göster/gizle düğmesi). */
  rightElement?: ReactNode;
};

export function Input({ ref, label, error, hint, rightElement, style, multiline, onFocus, onBlur, ...rest }: Props) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.wrapper}>
      {label ? <AppText style={styles.label}>{label}</AppText> : null}
      <View style={styles.fieldRow}>
        <TextInput
          ref={ref}
          placeholderTextColor={palette.ink[400]}
          multiline={multiline}
          accessibilityLabel={label}
          aria-invalid={!!error}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          style={[
            styles.field,
            multiline && styles.multiline,
            focused && styles.focused,
            !!error && styles.invalid,
            !!rightElement && styles.withRight,
            style,
          ]}
          {...rest}
        />
        {rightElement ? <View style={styles.right}>{rightElement}</View> : null}
      </View>
      {error ? (
        <AppText variant="caption" color={palette.danger[500]}>
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="caption">{hint}</AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 8 },
  fieldRow: { justifyContent: 'center' },
  withRight: { paddingRight: 52 },
  right: { position: 'absolute', right: 4, top: 0, bottom: 0, justifyContent: 'center' },
  label: { fontSize: 14, fontFamily: fonts.semibold, color: palette.ink[700] },
  field: {
    height: sizes.inputHeight,
    backgroundColor: '#FFFFFF',
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: palette.ink[200],
    paddingHorizontal: 14,
    fontSize: 15,
    fontFamily: fonts.medium,
    color: palette.ink[900],
  },
  multiline: { height: undefined, minHeight: 120, paddingTop: 12, paddingBottom: 12, textAlignVertical: 'top' },
  // Web'deki odak halkası: brand.500 kenar + 3 px brand.100 halka.
  focused: { borderColor: palette.brand[500], boxShadow: `0 0 0 3px ${palette.brand[100]}` },
  invalid: { borderColor: palette.danger[500], boxShadow: 'none' },
});
