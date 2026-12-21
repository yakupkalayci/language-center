import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert as NativeAlert, Pressable, StyleSheet } from 'react-native';

import { changePassword } from '@/api/auth';
import { getErrorMessage, type ApiErrorMessage } from '@/api/errors';
import { Alert, Button, Input, Screen } from '@/components/ui';
import { rules } from '@/lib/validation';
import { palette } from '@/theme';

type Values = { currentPassword: string; newPassword: string };

// Web'deki ChangePasswordModal: mevcut ve yeni şifre.
export function ChangePasswordScreen() {
  const [show, setShow] = useState(false);
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState<ApiErrorMessage | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ defaultValues: { currentPassword: '', newPassword: '' }, mode: 'onTouched' });

  const submit = async (values: Values) => {
    setServerError(null);
    setSaving(true);
    try {
      await changePassword(values.currentPassword, values.newPassword);
      router.back();
      NativeAlert.alert('Şifre güncellendi', 'Şifren başarıyla değiştirildi.');
    } catch (err) {
      setServerError(getErrorMessage(err));
      setSaving(false);
    }
  };

  const eye = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={show ? 'Şifreleri gizle' : 'Şifreleri göster'}
      onPress={() => setShow((v) => !v)}
      style={styles.eye}
      hitSlop={4}
    >
      <MaterialIcons name={show ? 'visibility-off' : 'visibility'} size={22} color={palette.ink[500]} />
    </Pressable>
  );

  return (
    <Screen scroll edges={[]}>
      {serverError ? <Alert title={serverError.title} description={serverError.description} /> : null}
      <Controller
        control={control}
        name="currentPassword"
        rules={rules.passwordLogin}
        render={({ field }) => (
          <Input
            label="Mevcut şifre"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={errors.currentPassword?.message}
            secureTextEntry={!show}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="current-password"
            textContentType="password"
            rightElement={eye}
          />
        )}
      />
      <Controller
        control={control}
        name="newPassword"
        rules={rules.passwordRegister}
        render={({ field }) => (
          <Input
            label="Yeni şifre"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={errors.newPassword?.message}
            hint="En az 8 karakter; büyük harf, küçük harf, rakam ve özel karakter (@$!%*?&)."
            secureTextEntry={!show}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            textContentType="newPassword"
            onSubmitEditing={() => handleSubmit(submit)()}
          />
        )}
      />
      <Button title="Güncelle" variant="primary" size="lg" loading={saving} onPress={() => handleSubmit(submit)()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  eye: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
