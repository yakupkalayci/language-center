import { router } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { getErrorMessage, type ApiErrorMessage } from '@/api/errors';
import { useSaveMediaWord, useSaveWord } from '@/api/queries';
import type { WordInput } from '@/api/words';
import { Alert, AppText, Button, Input, Screen } from '@/components/ui';
import { rules } from '@/lib/validation';
import { fonts, palette, spacing } from '@/theme';

import type { WordCardItem } from './WordCard';
import { wordTypeOptions } from './wordMeta';

type InputRef = ComponentRef<typeof TextInput>;

const toValues = (word?: WordCardItem): WordInput => ({
  word: word?.word ?? '',
  type: word?.type ?? '',
  description: word?.description ?? '',
  examples: word?.examples ?? '',
  synonyms: word?.synonyms ?? '',
  extraNotes: word?.extraNotes ?? '',
});

// Web'deki WordModal'ın ekle/güncelle hâli: aynı alanlar, aynı zorunlu kurallar.
// mediaId verilirse kelime o dizi/film koleksiyonuna kaydedilir.
export function WordForm({ word, mediaId }: { word?: WordCardItem; mediaId?: string }) {
  const isEdit = !!word;
  const saveWord = useSaveWord();
  const saveMediaWord = useSaveMediaWord(mediaId ?? '');
  const save = mediaId ? saveMediaWord : saveWord;
  const [serverError, setServerError] = useState<ApiErrorMessage | null>(null);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const descriptionRef = useRef<InputRef>(null);
  const examplesRef = useRef<InputRef>(null);
  const synonymsRef = useRef<InputRef>(null);
  const notesRef = useRef<InputRef>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<WordInput>({ defaultValues: toValues(word), mode: 'onTouched' });

  const submit = async (values: WordInput) => {
    setServerError(null);
    try {
      await save.mutateAsync({ id: word?.id, input: values });
      router.back();
    } catch (err) {
      setServerError(getErrorMessage(err));
      // Kaydet formun altında; hata mesajı en üstte görünür olsun.
      scrollRef.current?.scrollTo({ y: 0, animated: true });
    }
  };

  return (
    <Screen scroll edges={[]} ref={scrollRef}>
      {serverError ? <Alert title={serverError.title} description={serverError.description} /> : null}

      <Controller
        control={control}
        name="word"
        rules={rules.requiredText}
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Kelime"
            placeholder="ör. borrow"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.word?.message}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="next"
            onSubmitEditing={() => descriptionRef.current?.focus()}
            autoFocus={!isEdit}
          />
        )}
      />

      <Controller
        control={control}
        name="type"
        rules={rules.required}
        render={({ field: { onChange, value } }) => (
          <View style={styles.field}>
            <AppText style={styles.label}>Türü</AppText>
            <View style={styles.chips} accessibilityRole="radiogroup">
              {wordTypeOptions.map((option) => {
                const selected = value === option.value;
                return (
                  <Pressable
                    key={option.value}
                    onPress={() => onChange(option.value)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected }}
                    style={[styles.chip, selected && styles.chipSelected, !!errors.type && !selected && styles.chipInvalid]}
                  >
                    <AppText style={[styles.chipText, selected && styles.chipTextSelected]}>{option.label}</AppText>
                  </Pressable>
                );
              })}
            </View>
            {errors.type ? (
              <AppText variant="caption" color={palette.danger[500]}>
                {errors.type.message}
              </AppText>
            ) : null}
          </View>
        )}
      />

      <Controller
        control={control}
        name="description"
        rules={rules.requiredText}
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            ref={descriptionRef}
            label="Açıklama"
            placeholder="ör. ödünç almak"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.description?.message}
            returnKeyType="next"
            onSubmitEditing={() => examplesRef.current?.focus()}
          />
        )}
      />

      <Controller
        control={control}
        name="examples"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            ref={examplesRef}
            label="Örnekler"
            placeholder="ör. Can I borrow your pen?"
            hint="İsteğe bağlı"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            multiline
          />
        )}
      />

      <Controller
        control={control}
        name="synonyms"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            ref={synonymsRef}
            label="Benzer kelimeler"
            placeholder="ör. take, use"
            hint="İsteğe bağlı"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            autoCapitalize="none"
            returnKeyType="next"
            onSubmitEditing={() => notesRef.current?.focus()}
          />
        )}
      />

      <Controller
        control={control}
        name="extraNotes"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            ref={notesRef}
            label="Ekstra notlar"
            hint="İsteğe bağlı"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            multiline
          />
        )}
      />

      <View style={styles.actions}>
        <Button title="Vazgeç" variant="ghost" onPress={() => router.back()} style={styles.action} />
        <Button
          title={isEdit ? 'Güncelle' : 'Kaydet'}
          variant="primary"
          loading={save.isPending}
          onPress={() => handleSubmit(submit)()}
          style={styles.action}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  field: { gap: 6 },
  label: { fontFamily: fonts.semibold, fontSize: 14, color: palette.ink[700] },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] },
  chip: {
    minHeight: 44,
    paddingHorizontal: spacing[4],
    borderRadius: 999,
    borderWidth: 1,
    borderColor: palette.ink[200],
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipSelected: { backgroundColor: palette.brand[600], borderColor: palette.brand[600] },
  chipInvalid: { borderColor: palette.danger[500] },
  chipText: { fontFamily: fonts.semibold, fontSize: 15, color: palette.ink[700] },
  chipTextSelected: { color: '#FFFFFF' },
  actions: { flexDirection: 'row', gap: spacing[3], marginTop: spacing[2] },
  action: { flex: 1 },
});
