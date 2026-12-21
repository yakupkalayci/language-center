import { Stack } from 'expo-router';

import { accountItems, navItems } from '@/navigation/items';
import { fonts, palette, semantic } from '@/theme';

// Menüden açılan sayfalar sekmelerin üstüne itilir; başlıkları web menüsündeki adlar.
const stackScreens = [...navItems, ...accountItems].filter((item) => !item.tab);

export default function AppLayout() {
  return (
    <Stack
      screenOptions={{
        contentStyle: { backgroundColor: semantic.bg },
        headerShadowVisible: false,
        headerStyle: { backgroundColor: semantic.bg },
        headerTintColor: palette.ink[900],
        headerTitleStyle: { fontFamily: fonts.extrabold, fontSize: 17 },
        headerBackButtonDisplayMode: 'minimal',
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      {stackScreens.map((item) => (
        <Stack.Screen key={item.href} name={item.href.slice(1)} options={{ title: item.label }} />
      ))}
      <Stack.Screen name="gunluk-tekrar" options={{ title: 'Günlük tekrar' }} />
      {/* Başlığı oyun ekranı belirler (oyunun adı). */}
      <Stack.Screen name="oyun/[id]" options={{ title: 'Oyun' }} />
      {/* Başlıklarını ekranlar belirler (paketin / koleksiyonun adı). */}
      <Stack.Screen name="paket/[id]" options={{ title: 'Kelime paketi' }} />
      <Stack.Screen name="koleksiyon/[id]" options={{ title: 'Film / Dizi' }} />
      <Stack.Screen name="koleksiyon-formu" options={{ presentation: 'modal', title: 'Film / dizi ekle' }} />
      <Stack.Screen name="sifre-degistir" options={{ presentation: 'modal', title: 'Şifreyi değiştir' }} />
      {/* iOS'ta alttan açılan sayfa; başlığı ekran kendisi belirler (ekle / güncelle). */}
      <Stack.Screen name="kelime-formu" options={{ presentation: 'modal', title: 'Kelime ekle' }} />
    </Stack>
  );
}
