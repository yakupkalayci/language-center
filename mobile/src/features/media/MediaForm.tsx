import { router } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { getErrorMessage, type ApiErrorMessage } from '@/api/errors';
import type { MediaInput } from '@/api/media';
import { useSaveMedia } from '@/api/queries';
import { Alert, Button, Input, Screen } from '@/components/ui';
import { rules } from '@/lib/validation';
import type { Media } from '@/types/api';

const TITLE_MAX_LENGTH = 200; // server/api/routes/media.js

type Values = { title: string; image: string };

// Web'deki MediaModal: ad ve isteğe bağlı görsel adresi.
export function MediaForm({ media }: { media?: Media }) {
  const save = useSaveMedia();
  const [serverError, setServerError] = useState<ApiErrorMessage | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ defaultValues: { title: media?.title ?? '', image: media?.image ?? '' }, mode: 'onTouched' });

  const submit = async (values: Values) => {
    setServerError(null);
    const input: MediaInput = { title: values.title, image: values.image || null };
    try {
      const saved = await save.mutateAsync({ id: media?.id, input });
      // Yeni koleksiyon hemen açılsın, kelime eklemeye geçilebilsin.
      if (media) router.back();
      else router.replace({ pathname: '/koleksiyon/[id]', params: { id: saved.id } });
    } catch (err) {
      setServerError(getErrorMessage(err));
    }
  };

  return (
    <Screen scroll edges={[]}>
      {serverError ? <Alert title={serverError.title} description={serverError.description} /> : null}
      <Controller
        control={control}
        name="title"
        rules={{
          ...rules.requiredText,
          maxLength: { value: TITLE_MAX_LENGTH, message: `En fazla ${TITLE_MAX_LENGTH} karakter olabilir.` },
        }}
        render={({ field }) => (
          <Input
            label="Ad"
            placeholder="Ör. Friends"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={errors.title?.message}
            returnKeyType="next"
            autoFocus={!media}
          />
        )}
      />
      <Controller
        control={control}
        name="image"
        render={({ field }) => (
          <Input
            label="Görsel adresi (isteğe bağlı)"
            placeholder="https://…"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            keyboardType="url"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="done"
            onSubmitEditing={() => handleSubmit(submit)()}
          />
        )}
      />
      <Button title="Kaydet" variant="primary" size="lg" loading={save.isPending} onPress={() => handleSubmit(submit)()} />
    </Screen>
  );
}
