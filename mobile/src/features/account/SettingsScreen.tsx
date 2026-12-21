import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert as NativeAlert, StyleSheet, Switch, View } from 'react-native';

import { updateSettings } from '@/api/auth';
import { getErrorMessage, type ApiErrorMessage } from '@/api/errors';
import { Alert, AppText, Button, Card, Input, Screen, SegmentedControl } from '@/components/ui';
import { RULE_MESSAGES } from '@/lib/validation';
import { useAuthStore } from '@/store/auth';
import { palette, spacing } from '@/theme';
import type { AccentChoice } from '@/types/api';

export const DAILY_WORD_COUNT_MAX = 500; // server/api/routes/users.js

const ACCENTS: { value: AccentChoice; label: string }[] = [
  { value: 'EN_US', label: 'American' },
  { value: 'EN_GB', label: 'British' },
];

type Values = { dailyWordCount: string; accentChoice: AccentChoice; showOnLeaderboard: boolean };

// Web'deki SettingsPage: günlük hedef, telaffuz aksanı, sıralamada görünme.
export function SettingsScreen() {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const settings = user?.settings;
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState<ApiErrorMessage | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
  } = useForm<Values>({
    defaultValues: {
      dailyWordCount: String(settings?.dailyWordCount ?? 5),
      accentChoice: settings?.accentChoice ?? 'EN_US',
      // Eski kayıtlarda alan yoksa varsayılan olarak görünür.
      showOnLeaderboard: settings?.showOnLeaderboard ?? true,
    },
    mode: 'onTouched',
  });

  const submit = async (values: Values) => {
    setServerError(null);
    setSaving(true);
    try {
      const updated = await updateSettings({
        dailyWordCount: Number(values.dailyWordCount),
        accentChoice: values.accentChoice,
        showOnLeaderboard: values.showOnLeaderboard,
      });
      setUser(updated);
      reset(values);
      NativeAlert.alert('Ayarlar güncellendi', 'Kullanıcı ayarların başarıyla güncellendi.');
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen scroll edges={[]}>
      <AppText variant="muted">Günlük hedefini ve telaffuz aksanını belirle.</AppText>
      {serverError ? <Alert title={serverError.title} description={serverError.description} /> : null}

      <Card style={styles.card}>
        <Controller
          control={control}
          name="dailyWordCount"
          rules={{
            required: RULE_MESSAGES.TEXT.REQUIRED,
            validate: (v) => {
              const n = Number(v);
              return (
                (/^\d+$/.test(v.trim()) && n >= 0 && n <= DAILY_WORD_COUNT_MAX) ||
                `0 ile ${DAILY_WORD_COUNT_MAX} arasında bir sayı gir.`
              );
            },
          }}
          render={({ field }) => (
            <Input
              label="Günlük kaç yeni kelime öğrenmek istersin?"
              value={field.value}
              onChangeText={(text) => field.onChange(text.replace(/[^\d]/g, ''))}
              onBlur={field.onBlur}
              keyboardType="number-pad"
              maxLength={3}
              error={errors.dailyWordCount?.message}
              hint="Bugün yaptığın değişiklik yarından itibaren geçerli olur."
            />
          )}
        />

        <View style={styles.field}>
          <AppText variant="bodyStrong">Kelimeleri hangi aksanda dinlemek istersin?</AppText>
          <Controller
            control={control}
            name="accentChoice"
            render={({ field }) => <SegmentedControl options={ACCENTS} value={field.value} onChange={field.onChange} />}
          />
        </View>

        <View style={styles.divider} />

        <Controller
          control={control}
          name="showOnLeaderboard"
          render={({ field }) => (
            <View style={styles.switchRow}>
              <View style={styles.flex}>
                <AppText variant="bodyStrong">Sıralamada görün</AppText>
                <AppText variant="caption">
                  Açıkken adın ve soyadının baş harfi Sıralama listesinde diğer kullanıcılara görünür.
                </AppText>
              </View>
              <Switch
                value={field.value}
                onValueChange={field.onChange}
                accessibilityLabel="Sıralamada görün"
                trackColor={{ true: palette.brand[600], false: palette.ink[200] }}
                thumbColor="#FFFFFF"
                ios_backgroundColor={palette.ink[200]}
              />
            </View>
          )}
        />
      </Card>

      <Button
        title={saving ? 'Kaydediliyor...' : 'Ayarları kaydet'}
        variant="primary"
        size="lg"
        loading={saving}
        disabled={!isDirty}
        onPress={() => handleSubmit(submit)()}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: { gap: spacing[5] },
  field: { gap: spacing[2] },
  divider: { height: 1, backgroundColor: palette.ink[100] },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing[4] },
});
