import { useQueryClient } from '@tanstack/react-query';
import { Stack, useLocalSearchParams } from 'expo-router';

import { queryKeys } from '@/api/queries';
import { MediaForm } from '@/features/media/MediaForm';
import type { Media } from '@/types/api';

// /koleksiyon-formu → yeni dizi/film; ?id=… → listeden açılan koleksiyonu düzenler.
export default function Screen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const queryClient = useQueryClient();
  const media = id ? queryClient.getQueryData<Media[]>(queryKeys.mediaList)?.find((m) => m.id === id) : undefined;
  return (
    <>
      <Stack.Screen options={{ title: media ? 'Film / dizi düzenle' : 'Film / dizi ekle' }} />
      <MediaForm media={media} />
    </>
  );
}
