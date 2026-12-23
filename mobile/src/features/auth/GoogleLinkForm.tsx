import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet } from 'react-native';

import type { ApiErrorMessage } from '@/api/errors';
import { Alert, AppText, Button, Card, Input } from '@/components/ui';
import { rules } from '@/lib/validation';
import { spacing } from '@/theme';

type Props = {
  error: ApiErrorMessage | null;
  onSubmit: (password: string) => Promise<void>;
  onCancel: () => void;
};

// Google e-postası şifreli bir hesaba ait: bağlamadan önce o hesabın şifresi istenir.
export function GoogleLinkForm({ error, onSubmit, onCancel }: Props) {
  const [saving, setSaving] = useState(false);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<{ password: string }>({ defaultValues: { password: '' } });

  const submit = async ({ password }: { password: string }) => {
    setSaving(true);
    await onSubmit(password);
    setSaving(false);
  };

  return (
    <Card style={styles.card}>
      <AppText variant="muted">
        Bu e-posta adresiyle zaten bir hesabın var. Bağlamak için mevcut şifreni bir kez gir; sonraki girişlerde
        Google yeterli olacak.
      </AppText>
      {error ? <Alert title={error.title} description={error.description} /> : null}
      <Controller
        control={control}
        name="password"
        rules={rules.passwordLogin}
        render={({ field }) => (
          <Input
            label="Mevcut şifre"
            placeholder="Şifren"
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={() => handleSubmit(submit)()}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={errors.password?.message}
          />
        )}
      />
      <Button
        title="Bağla ve giriş yap"
        variant="primary"
        size="lg"
        fullWidth
        loading={saving}
        onPress={() => handleSubmit(submit)()}
      />
      <Button title="Vazgeç" variant="ghost" fullWidth disabled={saving} onPress={onCancel} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing[4] },
});
