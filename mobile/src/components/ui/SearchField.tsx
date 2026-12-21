import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { fonts, palette } from '@/theme';

type Props = {
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  accessibilityLabel?: string;
};

// Web'deki WordSearchInput: solda büyüteç, doluyken sağda temizle düğmesi.
export function SearchField({ value, onChangeText, placeholder, accessibilityLabel }: Props) {
  return (
    <View style={styles.wrapper}>
      <MaterialIcons name="search" size={22} color={palette.ink[400]} style={styles.icon} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={palette.ink[400]}
        accessibilityLabel={accessibilityLabel ?? placeholder}
        maxLength={100}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        clearButtonMode="never"
        style={styles.field}
      />
      {value ? (
        <Pressable
          onPress={() => onChangeText('')}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Aramayı temizle"
          style={styles.clear}
        >
          <MaterialIcons name="close" size={20} color={palette.ink[500]} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { justifyContent: 'center' },
  icon: { position: 'absolute', left: 14, zIndex: 1 },
  field: {
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: palette.ink[200],
    backgroundColor: '#FFFFFF',
    paddingLeft: 46,
    paddingRight: 48,
    fontSize: 16,
    fontFamily: fonts.medium,
    color: palette.ink[900],
  },
  clear: { position: 'absolute', right: 6, width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
});
