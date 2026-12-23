import { router } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert as NativeAlert, StyleSheet, View } from 'react-native';

import { deleteAccount, updateProfile, type ProfileInput } from '@/api/auth';
import { getErrorMessage, type ApiErrorMessage } from '@/api/errors';
import { Alert, AppText, Button, Card, Input, Screen } from '@/components/ui';
import { rules } from '@/lib/validation';
import { useAuthStore } from '@/store/auth';
import { palette, spacing } from '@/theme';

type Values = { firstName: string; lastName: string; email: string };

// Web'deki ProfilePage: ad, soyad, e-posta; şifre değiştirme; hesabı silme.
export function ProfileScreen() {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const clearSession = useAuthStore((s) => s.clearSession);
  // Yalnızca Google ile giriş yapan hesabın şifresi yoktur.
  const hasPassword = user?.hasPassword !== false;
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [serverError, setServerError] = useState<ApiErrorMessage | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isDirty, dirtyFields },
    reset,
  } = useForm<Values>({
    defaultValues: { firstName: user?.firstName ?? '', lastName: user?.lastName ?? '', email: user?.email ?? '' },
    mode: 'onTouched',
  });

  const submit = async (values: Values) => {
    setServerError(null);
    // Yalnızca değişen alanlar gönderilir (web ile aynı).
    const changed: ProfileInput = {};
    if (dirtyFields.firstName) changed.firstName = values.firstName.trim();
    if (dirtyFields.lastName) changed.lastName = values.lastName.trim();
    if (dirtyFields.email) changed.email = values.email.trim();
    setSaving(true);
    try {
      const updated = await updateProfile(changed);
      setUser(updated);
      reset({ firstName: updated.firstName, lastName: updated.lastName, email: updated.email });
      NativeAlert.alert('Profil güncellendi', 'Bilgilerin başarıyla güncellendi.');
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = () =>
    NativeAlert.alert(
      'Hesabı sil',
      'Hesabın, tüm kelimelerin ve ilerlemen kalıcı olarak silinecek. Bu işlem geri alınamaz. Emin misin?',
      [
        { text: 'Hayır', style: 'cancel' },
        {
          text: 'Evet, sil',
          style: 'destructive',
          onPress: async () => {
            if (!user) return;
            setDeleting(true);
            try {
              await deleteAccount(user.id);
              // Token'lar silindi; oturum ekranı giriş sayfasına döner.
              clearSession();
            } catch (err) {
              const { title, description } = getErrorMessage(err);
              NativeAlert.alert(title, description);
              setDeleting(false);
            }
          },
        },
      ],
    );

  return (
    <Screen scroll edges={[]}>
      <AppText variant="muted">Hesap bilgilerini güncelle.</AppText>
      {serverError ? <Alert title={serverError.title} description={serverError.description} /> : null}

      <Card style={styles.card}>
        <Controller
          control={control}
          name="firstName"
          rules={rules.name}
          render={({ field }) => (
            <Input
              label="İsim"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={errors.firstName?.message}
              autoComplete="given-name"
              textContentType="givenName"
            />
          )}
        />
        <Controller
          control={control}
          name="lastName"
          rules={rules.name}
          render={({ field }) => (
            <Input
              label="Soyisim"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={errors.lastName?.message}
              autoComplete="family-name"
              textContentType="familyName"
            />
          )}
        />
        <Controller
          control={control}
          name="email"
          rules={rules.email}
          render={({ field }) => (
            <Input
              label="E-posta adresi"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={errors.email?.message}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
            />
          )}
        />
        <Button
          title="Değişiklikleri kaydet"
          variant="primary"
          loading={saving}
          disabled={!isDirty}
          onPress={() => handleSubmit(submit)()}
        />
      </Card>

      <Card style={styles.row}>
        <View style={styles.text}>
          <AppText variant="bodyStrong">Şifre</AppText>
          <AppText variant="small" color={palette.ink[500]}>
            {hasPassword
              ? 'Hesabının güvenliği için şifreni düzenli olarak değiştir.'
              : 'Google ile giriş yapıyorsun. E-postanla da girebilmek için şifre belirleyebilirsin.'}
          </AppText>
        </View>
        <Button
          title={hasPassword ? 'Şifreyi değiştir' : 'Şifre belirle'}
          variant="outline"
          onPress={() => router.push('/sifre-degistir')}
        />
      </Card>

      <Card style={[styles.row, styles.danger]}>
        <View style={styles.text}>
          <AppText variant="bodyStrong" color={palette.danger[600]}>
            Hesabı sil
          </AppText>
          <AppText variant="small" color={palette.ink[500]}>
            Tüm kelimelerin ve ilerlemen kalıcı olarak silinir.
          </AppText>
        </View>
        <Button title="Hesabı sil" variant="danger" loading={deleting} onPress={confirmDelete} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing[4] },
  row: { gap: spacing[3] },
  text: { gap: 2 },
  danger: { borderColor: palette.danger[50] },
});
