import * as Speech from 'expo-speech';

import type { AccentChoice } from '@/types/api';

// Tek kaynak: web istemcisinin sabitleri (metro.config.js watchFolders).
import { accentMap } from '../../../../client/src/common/constants/accents';
import { WORD_TYPE_LABELS, WORD_TYPES } from '../../../../client/src/common/constants/wordTypes';

// Formdaki tür seçenekleri: değer sunucunun beklediği (NOUN…), etiket Türkçe (rozetteki gibi).
export const wordTypeOptions = (WORD_TYPES as { value: string }[]).map(({ value }) => ({
  value,
  label: (WORD_TYPE_LABELS as Record<string, string>)[value] ?? value,
}));

export function wordTypeLabel(type: string | null | undefined) {
  if (!type) return null;
  return (WORD_TYPE_LABELS as Record<string, string>)[type] ?? type;
}

export function speechLanguage(accent: AccentChoice | undefined) {
  return (accentMap as Record<string, string>)[accent ?? 'EN_US'] ?? 'en-US';
}

// Web'deki SpeakButton: kullanıcının ayarlardaki aksanıyla sesli okur.
export function speakWord(word: string, accent: AccentChoice | undefined) {
  Speech.stop();
  Speech.speak(word, { language: speechLanguage(accent), rate: 0.9 });
}
