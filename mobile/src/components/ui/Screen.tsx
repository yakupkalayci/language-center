import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView, useSafeAreaInsets, type Edge } from 'react-native-safe-area-context';

import { semantic, spacing } from '@/theme';

type Props = {
  children: ReactNode;
  scroll?: boolean;
  edges?: Edge[];
  contentStyle?: StyleProp<ViewStyle>;
};

// Uygulama zemini (ink.50) + güvenli alan + standart yatay boşluk.
export function Screen({ children, scroll = false, edges = ['top'], contentStyle }: Props) {
  const insets = useSafeAreaInsets();
  // Alt kenar SafeAreaView'a verilmediyse (ör. sekme çubuğu yokken), kaydırılan içeriğin
  // sonu ana ekran çubuğunun altında kalmasın.
  const bottomPad = edges.includes('bottom') ? spacing[4] : insets.bottom + spacing[4];

  return (
    <SafeAreaView style={styles.root} edges={edges}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={[styles.content, { paddingBottom: bottomPad }, contentStyle]}
          keyboardShouldPersistTaps="handled"
          // iOS: klavye açılınca içerik kaydırılabilir kalır (KeyboardAvoidingView gerekmez).
          // Android'de pencere zaten yeniden boyutlanır (adjustResize).
          automaticallyAdjustKeyboardInsets
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.content, styles.fill, { paddingBottom: bottomPad }, contentStyle]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: semantic.bg },
  fill: { flex: 1 },
  content: { paddingHorizontal: spacing[5], paddingVertical: spacing[4], gap: spacing[4] },
});
