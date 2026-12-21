import { useLocalSearchParams } from 'expo-router';

import { PackWordsScreen } from '@/features/packs/PackWordsScreen';

// /paket/:id?tur=word|media — kelime paketi ya da dizi/film paketinin kelimeleri.
export default function Screen() {
  const { id, tur } = useLocalSearchParams<{ id: string; tur?: string }>();
  return <PackWordsScreen kind={tur === 'media' ? 'media' : 'word'} id={id} />;
}
