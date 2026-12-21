import type { MediaPack, PackAddResult, PackDetail, SuccessResponse, WordPack } from '@/types/api';

import { api } from './client';

// Kelime paketleri (/packs) ve dizi-film paketleri (/mediaPacks) aynı biçimde çalışır.
export type PackKind = 'word' | 'media';

const BASE: Record<PackKind, string> = { word: '/packs', media: '/mediaPacks' };

export async function getWordPacks(): Promise<WordPack[]> {
  const res = await api.get<SuccessResponse<{ packs: WordPack[] }>>(BASE.word);
  return res.data.data.packs;
}

export async function getMediaPacks(): Promise<MediaPack[]> {
  const res = await api.get<SuccessResponse<{ packs: MediaPack[] }>>(BASE.media);
  return res.data.data.packs;
}

export async function getPack(kind: PackKind, id: string): Promise<PackDetail> {
  const res = await api.get<SuccessResponse<{ pack: PackDetail }>>(`${BASE[kind]}/${encodeURIComponent(id)}`);
  return res.data.data.pack;
}

// words verilmezse paketin tamamı eklenir.
export async function addPack(kind: PackKind, id: string, words?: string[]): Promise<PackAddResult> {
  const res = await api.post<SuccessResponse<PackAddResult>>(
    `${BASE[kind]}/${encodeURIComponent(id)}/add`,
    words ? { words } : undefined,
  );
  return res.data.data;
}
