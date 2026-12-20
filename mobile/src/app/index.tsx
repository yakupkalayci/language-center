import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

import { AppText, Badge, Button, Card, IconChip, Input, Screen } from '@/components/ui';
import { env } from '@/config/env';
import { gradientDirection, palette, radii, reviewGradient, spacing } from '@/theme';

// 1. aşama: UI bileşen setinin vitrini. 2. aşamada giriş akışıyla değiştirilecek.
export default function ShowcaseScreen() {
  return (
    <Screen scroll>
      <View style={styles.header}>
        <AppText variant="eyebrow">My Language Center</AppText>
        <AppText variant="pageTitle">Bileşen vitrini</AppText>
        <AppText variant="muted">API: {env.apiUrl}</AppText>
      </View>

      <LinearGradient colors={reviewGradient} {...gradientDirection} style={styles.review}>
        <AppText variant="eyebrow" color={palette.brand[100]}>
          Bugünün tekrarı
        </AppText>
        <AppText variant="title" color="#FFFFFF">
          12 kelime seni bekliyor
        </AppText>
        <Button title="Tekrara başla" variant="light" style={styles.reviewButton} />
      </LinearGradient>

      <Card>
        <View style={styles.row}>
          <IconChip name="menu-book" />
          <View style={styles.flex}>
            <AppText variant="cardTitle">Tüm kelimeler</AppText>
            <AppText variant="muted">248 kelime</AppText>
          </View>
          <MaterialIcons name="chevron-right" size={24} color={palette.ink[400]} />
        </View>
      </Card>

      <Card style={styles.wordCard}>
        <View style={styles.rowBetween}>
          <Badge label="Fiil" />
          <MaterialIcons name="volume-up" size={22} color={palette.brand[600]} />
        </View>
        <AppText variant="pageTitle">persevere</AppText>
        <AppText variant="bodyStrong">azmetmek, sebat etmek</AppText>
        <AppText variant="muted">She persevered despite the difficulties.</AppText>
      </Card>

      <Card style={styles.stack}>
        <Input label="E-posta" placeholder="ornek@mail.com" keyboardType="email-address" autoCapitalize="none" />
        <Input label="Şifre" placeholder="••••••••" secureTextEntry error="Şifre en az 8 karakter olmalı" />
      </Card>

      <View style={styles.stack}>
        <Button title="Kelime ekle" variant="primary" size="lg" fullWidth />
        <Button title="İkincil" variant="secondary" fullWidth />
        <Button title="Outline" variant="outline" fullWidth />
        <Button title="Ghost" variant="ghost" fullWidth />
        <View style={styles.row}>
          <Button title="Sil" variant="danger" size="sm" />
          <Button title="Vurgu" variant="accent" size="sm" />
          <Button title="Yükleniyor" variant="primary" size="sm" loading />
        </View>
      </View>

      <View style={styles.row}>
        <Badge label="İsim" />
        <Badge label="Öğrenildi" tone="success" />
        <Badge label="Yeni" tone="accent" />
        <Badge label="Zarf" tone="neutral" />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: 4 },
  review: { borderRadius: radii.xl, padding: spacing[5], gap: spacing[2] },
  reviewButton: { alignSelf: 'flex-start', marginTop: spacing[2] },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing[3], flexWrap: 'wrap' },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  flex: { flex: 1 },
  wordCard: { gap: spacing[2] },
  stack: { gap: spacing[3] },
});
