import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, Card, Screen } from '@/components/ui';
import { useAuthStore } from '@/store/auth';
import { gradientDirection, palette, radii, reviewGradient, spacing } from '@/theme';

// 2. aşama: oturum açmış kullanıcının geçici ana sayfası. 3. aşamada sekmeli yapıyla değişecek.
export default function HomeScreen() {
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut();
  };

  return (
    <Screen scroll>
      <View style={styles.header}>
        <AppText variant="eyebrow">Ana sayfa</AppText>
        <AppText variant="pageTitle">Merhaba {user?.firstName} 👋</AppText>
        <AppText variant="muted">{user?.email}</AppText>
      </View>

      <LinearGradient colors={reviewGradient} {...gradientDirection} style={styles.review}>
        <AppText variant="eyebrow" color={palette.brand[100]}>
          Günlük hedef
        </AppText>
        <AppText variant="title" color="#FFFFFF">
          Günde {user?.settings?.dailyWordCount ?? 5} kelime
        </AppText>
      </LinearGradient>

      <Card>
        <AppText variant="cardTitle">Yakında</AppText>
        <AppText variant="muted">Kelimeler, günlük tekrar ve oyunlar sonraki aşamalarda burada olacak.</AppText>
      </Card>

      <Button title="Çıkış yap" variant="outline" fullWidth loading={signingOut} onPress={handleSignOut} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: 4 },
  review: { borderRadius: radii.xl, padding: spacing[5], gap: spacing[2] },
});
