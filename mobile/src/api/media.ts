import type { Media, MediaWord, MediaWordPage, SuccessResponse } from '@/types/api';

import { api } from './client';
import type { WordInput } from './words';

export type MediaInput = { title: string; image: string | null };

const clean = (input: MediaInput) => ({ title: input.title.trim(), image: input.image?.trim() || null });

export async function getMediaList(): Promise<Media[]> {
  const res = await api.get<SuccessResponse<{ medias: Media[] }>>('/media');
  return res.data.data.medias;
}

export async function getMedia(id: string): Promise<Media> {
  const res = await api.get<SuccessResponse<{ media: Media }>>(`/media/${id}`);
  return res.data.data.media;
}

export async function createMedia(input: MediaInput): Promise<Media> {
  const res = await api.post<SuccessResponse<{ media: Media }>>('/media', clean(input));
  return res.data.data.media;
}

export async function updateMedia(id: string, input: MediaInput): Promise<Media> {
  const res = await api.put<SuccessResponse<{ media: Media }>>(`/media/${id}`, clean(input));
  return res.data.data.media;
}

export async function deleteMedia(id: string): Promise<void> {
  await api.delete(`/media/${id}`);
}

export async function getMediaWords(mediaId: string, page: number, pageSize = 20): Promise<MediaWordPage> {
  const res = await api.get<SuccessResponse<MediaWordPage>>(`/mediawords/${mediaId}/words`, {
    params: { pageIndex: page, pageSize },
  });
  return res.data.data;
}

// Kelime alanları /words ile aynı kurallarla sunucuda doğrulanır (server/api/lib/wordInput.js).
export async function addMediaWord(mediaId: string, input: WordInput): Promise<MediaWord> {
  const res = await api.post<SuccessResponse<{ word: MediaWord }>>(`/mediawords/${mediaId}/words`, input);
  return res.data.data.word;
}

export async function updateMediaWord(mediaId: string, id: string, input: WordInput): Promise<MediaWord> {
  const res = await api.put<SuccessResponse<{ word: MediaWord }>>(`/mediawords/${mediaId}/words/${id}`, input);
  return res.data.data.word;
}

export async function deleteMediaWord(mediaId: string, id: string): Promise<void> {
  await api.delete(`/mediawords/${mediaId}/words/${id}`);
}
