import type { ComponentRef, ReactElement, ReactNode, Ref } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type RefreshControlProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets, type Edge } from 'react-native-safe-area-context';

import { semantic, spacing } from '@/theme';

type Props = {
  children: ReactNode;
  scroll?: boolean;
  edges?: Edge[];
  contentStyle?: StyleProp<ViewStyle>;
  // Sekme ekranlarında alt güvenli alanı sekme çubuğu karşılar.
  inTabs?: boolean;
  refreshControl?: ReactElement<RefreshControlProps>;
  // Yalnızca scroll modunda: ekranın kendisi içeriği kaydırabilsin (ör. hata mesajına dönmek).
  ref?: Ref<ComponentRef<typeof ScrollView>>;
};

// Uygulama zemini (ink.50) + güvenli alan + standart yatay boşluk.
export function Screen({ children, scroll = false, edges = ['top'], contentStyle, inTabs = false, refreshControl, ref }: Props) {
  const insets = useSafeAreaInsets();
  // Alt kenar SafeAreaView'a verilmediyse (ör. sekme çubuğu yokken), kaydırılan içeriğin
  // sonu ana ekran çubuğunun altında kalmasın.
  const bottomPad = inTabs ? spacing[6] : edges.includes('bottom') ? spacing[4] : insets.bottom + spacing[4];

  return (
    <SafeAreaView style={styles.root} edges={edges}>
      {scroll ? (
        <ScrollView
          ref={ref}
          contentContainerStyle={[styles.content, { paddingBottom: bottomPad }, contentStyle]}
          keyboardShouldPersistTaps="handled"
          // iOS: klavye açılınca içerik kaydırılabilir kalır (KeyboardAvoidingView gerekmez).
          // Android'de pencere zaten yeniden boyutlanır (adjustResize).
          automaticallyAdjustKeyboardInsets
          showsVerticalScrollIndicator={false}
          refreshControl={refreshControl}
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
