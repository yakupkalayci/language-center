import { QueryClient } from '@tanstack/react-query';

import type { Word, WordPage } from '@/types/api';

import { findCachedWord, queryKeys } from '../queries';

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

const word = (id: string): Word => ({
  id,
  word: id,
  type: 'NOUN',
  description: 'anlam',
  extraNotes: null,
  examples: null,
  synonyms: null,
  reviewStage: 0,
  nextReviewAt: null,
  lastReviewedAt: null,
  packId: null,
  createdAt: '2026-12-21T00:00:00.000Z',
});

const page = (ids: string[], pageNo = 1): WordPage => ({
  words: ids.map(word),
  pagination: { total: 3, page: pageNo, pageSize: 2, totalPages: 2, hasNext: pageNo < 2, hasPrev: pageNo > 1 },
});

// gcTime: Infinity → önbellek temizlik zamanlayıcısı kurulmaz, Jest açık zamanlayıcıda beklemez.
const newClient = () => new QueryClient({ defaultOptions: { queries: { gcTime: Infinity } } });

describe('findCachedWord', () => {
  it('finds a word on any page of an infinite list', () => {
    const client = newClient();
    client.setQueryData(queryKeys.wordList('', ''), { pages: [page(['a', 'b']), page(['c'], 2)], pageParams: [1, 2] });
    expect(findCachedWord(client, 'c')?.id).toBe('c');
  });

  it('finds a word in a home preview', () => {
    const client = newClient();
    client.setQueryData(queryKeys.wordPreview('day', 5), page(['x']));
    expect(findCachedWord(client, 'x')?.id).toBe('x');
  });

  it('returns undefined for unknown ids', () => {
    const client = newClient();
    client.setQueryData(queryKeys.wordList('', ''), { pages: [page(['a'])], pageParams: [1] });
    expect(findCachedWord(client, 'zzz')).toBeUndefined();
  });
});
