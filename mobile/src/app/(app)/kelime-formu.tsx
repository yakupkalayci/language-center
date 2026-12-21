import { useQueryClient } from '@tanstack/react-query';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { findCachedMediaWord, findCachedWord } from '@/api/queries';
import { AppText, Button } from '@/components/ui';
import { WordForm } from '@/features/words/WordForm';
import { spacing } from '@/theme';

// /kelime-formu → yeni kelime; /kelime-formu?id=… → listeden açılan kelimeyi düzenler.
// koleksiyon=… verilirse kelime o dizi/film koleksiyonuna eklenir ya da orada güncellenir.
export default function WordFormScreen() {
  const { id, koleksiyon } = useLocalSearchParams<{ id?: string; koleksiyon?: string }>();
  const queryClient = useQueryClient();
  let word;
  if (id) word = koleksiyon ? findCachedMediaWord(queryClient, koleksiyon, id) : findCachedWord(queryClient, id);

  if (id && !word) {
    return (
      <View style={styles.missing}>
        <Stack.Screen options={{ title: 'Kelime güncelle' }} />
        <AppText variant="muted" align="center">
          Kelime bulunamadı. Listeyi yenileyip tekrar dene.
        </AppText>
        <Button title="Geri dön" variant="outline" onPress={() => router.back()} />
      </View>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: word ? 'Kelime güncelle' : 'Kelime ekle' }} />
      <WordForm word={word} mediaId={koleksiyon} />
    </>
  );
}

const styles = StyleSheet.create({
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing[3], padding: spacing[6] },
});
