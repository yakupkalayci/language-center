import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router, usePathname, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Button, IconChip } from '@/components/ui';
import { accountItems, navItems, type NavItem } from '@/navigation/items';
import { useAuthStore } from '@/store/auth';
import { fonts, palette, spacing } from '@/theme';

type Props = { visible: boolean; onClose: () => void };

// Web'deki alt çekmece: tüm sayfalar, hesap bölümü ve çıkış.
// Yerel Modal yerine sekme düzeninin üstüne çizilen bir katman: iOS, Modal kapanırken
// yapılan yönlendirmeyi yok sayıyordu ve Modal'ın açılışı gecikmeliydi.
export function MenuSheet({ visible, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const signOut = useAuthStore((s) => s.signOut);
  const [signingOut, setSigningOut] = useState(false);

  // Android geri tuşu önce menüyü kapatsın.
  useEffect(() => {
    if (!visible) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [visible, onClose]);

  const go = (href: string) => {
    onClose();
    if (href !== pathname) router.navigate(href as Href);
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut();
    setSigningOut(false);
    onClose();
  };

  return (
    visible && (
      <View style={styles.overlay}>
        <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(200)} style={styles.backdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Menüyü kapat" />
        </Animated.View>
        <Animated.View
          entering={SlideInDown.duration(260)}
          exiting={SlideOutDown.duration(200)}
          accessibilityViewIsModal
          style={[styles.sheet, { paddingBottom: insets.bottom + spacing[4] }]}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <View style={styles.brand}>
              <IconChip name="translate" size={36} />
              <AppText variant="cardTitle">My Language Center</AppText>
            </View>
            <Pressable onPress={onClose} hitSlop={12} accessibilityRole="button" accessibilityLabel="Kapat">
              <MaterialIcons name="close" size={24} color={palette.ink[500]} />
            </Pressable>
          </View>

          <ScrollView style={styles.scroll} contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
            {navItems.map((item) => (
              <MenuRow key={item.href} item={item} active={item.href === pathname} onPress={() => go(item.href)} />
            ))}
            <AppText variant="caption" style={styles.section}>
              HESAP
            </AppText>
            {accountItems.map((item) => (
              <MenuRow key={item.href} item={item} active={item.href === pathname} onPress={() => go(item.href)} />
            ))}
            <Button
              title="Çıkış yap"
              variant="outline"
              fullWidth
              loading={signingOut}
              onPress={handleSignOut}
              style={styles.signOut}
              textColor={palette.danger[500]}
            />
          </ScrollView>
        </Animated.View>
      </View>
    )
  );
}

function MenuRow({ item, active, onPress }: { item: NavItem; active: boolean; onPress: () => void }) {
  const color = active ? palette.brand[600] : palette.ink[700];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      // Simge yazı tipi glifi etiketin başına boş bir parça ekliyordu (", Ana sayfa").
      accessibilityLabel={item.label}
      accessibilityState={{ selected: active }}
      style={({ pressed }) => [styles.row, (active || pressed) && styles.rowActive]}
    >
      <MaterialIcons name={item.icon} size={22} color={active ? palette.brand[600] : palette.ink[400]} />
      <AppText variant="bodyStrong" style={{ color, fontFamily: active ? fonts.bold : fonts.semibold }}>
        {item.label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFill, justifyContent: 'flex-end', zIndex: 10 },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(20, 18, 43, 0.45)' },
  sheet: {
    maxHeight: '85%',
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: spacing[4],
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 999,
    backgroundColor: palette.ink[200],
    marginTop: spacing[3],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[3],
    paddingVertical: spacing[4],
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: spacing[3] },
  // Sayfanın en fazla %85'i kadar yer kaplar; sığmayan satırlar kaydırılır.
  scroll: { flexShrink: 1 },
  list: { gap: 2, paddingBottom: spacing[2] },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    minHeight: 48,
    paddingHorizontal: spacing[3],
    borderRadius: 14,
  },
  rowActive: { backgroundColor: palette.brand[50] },
  section: { marginTop: spacing[5], marginBottom: spacing[2], paddingHorizontal: spacing[3], letterSpacing: 0.7 },
  signOut: { marginTop: spacing[5] },
});
