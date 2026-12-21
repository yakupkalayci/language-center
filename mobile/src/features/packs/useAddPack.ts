import { router } from 'expo-router';
import { Alert } from 'react-native';

import { getErrorMessage } from '@/api/errors';
import type { PackKind } from '@/api/packs';
import { queryKeys, useAddPack } from '@/api/queries';
import { useQueryClient } from '@tanstack/react-query';

// Paket ekleme ve sonrası (web'deki toast + yönlendirmeler):
// - kelime paketi: ilk kelimelerini ekleyen kullanıcıya hemen tekrara başlamayı önerir,
// - dizi/film paketi: oluşan koleksiyonu açar.
export function useAddPackFlow() {
  const add = useAddPack();
  const queryClient = useQueryClient();

  const run = async (kind: PackKind, id: string, words?: string[], { replace = false } = {}) => {
    const hadNoWords = queryClient.getQueryData<number>(queryKeys.wordTotal) === 0;
    try {
      const result = await add.mutateAsync({ kind, id, words });
      if (kind === 'media') {
        const description = result.addedToList
          ? `${result.addedToList} kelime günlük tekrarına da eklendi.`
          : 'Bu kelimeler zaten kelime listende olduğu için tekrarına yeniden eklenmedi.';
        Alert.alert(result.title, description);
        if (result.mediaId) {
          const target = { pathname: '/koleksiyon/[id]', params: { id: result.mediaId } } as const;
          if (replace) router.replace(target);
          else router.push(target);
        }
        return;
      }
      if (replace) router.back();
      if (result.added && hadNoWords) {
        Alert.alert(result.title, 'İlk kelimelerin hazır. Hemen tekrar etmeye başlayabilirsin.', [
          { text: 'Sonra', style: 'cancel' },
          { text: 'Tekrara başla', onPress: () => router.push('/gunluk-tekrar') },
        ]);
      } else {
        Alert.alert(result.title, result.added ? 'Her gün günlük hedefin kadarı tekrarına gelecek.' : undefined);
      }
    } catch (err) {
      const { title, description } = getErrorMessage(err);
      Alert.alert(kind === 'media' ? 'Eklenemedi' : 'Paket eklenemedi', description || title);
    }
  };

  return { run, isPending: add.isPending, pendingId: add.isPending ? add.variables?.id : undefined };
}
