import * as Speech from 'expo-speech';

import { uniqueById } from '../uniqueById';
import { speakWord, speechLanguage, wordTypeLabel, wordTypeOptions } from '../wordMeta';

// jest.mock en üste taşınır (hoisting), içe aktarımlar sahte modülü alır.
jest.mock('expo-speech', () => ({ speak: jest.fn(), stop: jest.fn() }));

describe('word metadata (shared with the web client)', () => {
  it('offers the four server word types with Turkish labels', () => {
    expect(wordTypeOptions).toEqual([
      { value: 'NOUN', label: 'İsim' },
      { value: 'VERB', label: 'Fiil' },
      { value: 'ADJECTIVE', label: 'Sıfat' },
      { value: 'ADVERB', label: 'Zarf' },
    ]);
  });

  it('labels known types and passes unknown ones through', () => {
    expect(wordTypeLabel('VERB')).toBe('Fiil');
    expect(wordTypeLabel('PHRASE')).toBe('PHRASE');
    expect(wordTypeLabel(null)).toBeNull();
  });

  it('maps the accent setting to a speech language', () => {
    expect(speechLanguage('EN_GB')).toBe('en-GB');
    expect(speechLanguage(undefined)).toBe('en-US');
  });

  it('speaks with the chosen accent and stops any previous speech', () => {
    speakWord('borrow', 'EN_GB');
    expect(Speech.stop).toHaveBeenCalled();
    expect(Speech.speak).toHaveBeenCalledWith('borrow', expect.objectContaining({ language: 'en-GB' }));
  });
});

describe('uniqueById', () => {
  it('keeps the first occurrence of each word across pages', () => {
    const w = (id: string) => ({ id }) as Parameters<typeof uniqueById>[0][number];
    expect(uniqueById([w('a'), w('b'), w('a'), w('c'), w('b')]).map((x) => x.id)).toEqual(['a', 'b', 'c']);
  });
});
