import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppText, Button, IconChip } from '@/components/ui';
import { useAuthStore } from '@/store/auth';
import { semantic, spacing } from '@/theme';
import { fontAssets } from '@/theme/fonts';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  const status = useAuthStore((s) => s.status);
  const bootstrap = useAuthStore((s) => s.bootstrap);
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: 1, staleTime: 30_000 },
        },
      }),
  );

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  // Çıkışta bir önceki kullanıcının önbelleğe alınmış verisi kalmasın.
  useEffect(() => {
    if (status === 'unauthenticated') queryClient.clear();
  }, [status, queryClient]);

  const ready = (fontsLoaded || !!fontError) && status !== 'loading';

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) {
    return null;
  }

  const isAuthenticated = status === 'authenticated';

  return (
    <GestureHandlerRootView style={styles.flex}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style="dark" />
          {status === 'offline' ? (
            <OfflineScreen onRetry={bootstrap} />
          ) : (
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: semantic.bg } }}>
              <Stack.Protected guard={isAuthenticated}>
                <Stack.Screen name="index" />
              </Stack.Protected>
              <Stack.Protected guard={!isAuthenticated}>
                <Stack.Screen name="giris" />
              </Stack.Protected>
            </Stack>
          )}
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

// Kayıtlı oturum var ama sunucuya ulaşılamadı: çıkış yaptırmadan tekrar denetir.
function OfflineScreen({ onRetry }: { onRetry: () => void }) {
  return (
    <View style={styles.offline}>
      <IconChip name="wifi-off" size={56} />
      <AppText variant="title" align="center">
        Sunucuya ulaşılamadı
      </AppText>
      <AppText variant="muted" align="center">
        İnternet bağlantını kontrol edip tekrar dene.
      </AppText>
      <Button title="Tekrar dene" variant="primary" onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  offline: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[3],
    padding: spacing[6],
    backgroundColor: semantic.bg,
  },
});
