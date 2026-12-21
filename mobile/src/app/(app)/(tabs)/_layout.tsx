import type { Href } from 'expo-router';
import { TabList, TabSlot, TabTrigger, Tabs } from 'expo-router/ui';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MenuSheet } from '@/components/navigation/MenuSheet';
import { TabButton } from '@/components/navigation/TabButton';
import { routeName, tabItems } from '@/navigation/items';
import { palette, semantic } from '@/theme';

// Web'deki MobileTabBar: 4 sekme + tüm sayfaları açan "Menü" düğmesi.
export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <View style={styles.root}>
      <Tabs style={styles.root}>
        <TabSlot />
        <TabList style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 4) }]}>
          {tabItems.map((tab) => (
            <TabTrigger key={tab.href} name={routeName(tab.href)} href={tab.href as Href} asChild>
              <TabButton icon={tab.icon} label={tab.short ?? tab.label} />
            </TabTrigger>
          ))}
          <TabButton
            icon="menu"
            label="Menü"
            accessibilityLabel="Tüm sayfalar"
            isFocused={menuOpen}
            onPress={() => setMenuOpen(true)}
          />
        </TabList>
      </Tabs>
      <MenuSheet visible={menuOpen} onClose={() => setMenuOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: semantic.bg },
  bar: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: palette.ink[100],
    paddingHorizontal: 8,
    paddingTop: 4,
  },
});
