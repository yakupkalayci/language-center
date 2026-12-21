import { AxiosError } from 'axios';

import { SessionExpiredError } from './client';

export type ApiErrorMessage = { title: string; description: string };

/** Sunucunun { status: 'error', error: { title, description } } zarfını kullanıcı mesajına çevirir. */
export function getErrorMessage(err: unknown): ApiErrorMessage {
  if (err instanceof SessionExpiredError) {
    return { title: 'Oturum sona erdi', description: 'Lütfen tekrar giriş yap.' };
  }
  if (err instanceof AxiosError) {
    const body = err.response?.data as { error?: { title?: string; description?: string } } | undefined;
    if (body?.error?.description) {
      return { title: body.error.title || 'Hata', description: body.error.description };
    }
    if (!err.response) {
      return { title: 'Bağlantı hatası', description: 'Sunucuya ulaşılamadı. İnternet bağlantını kontrol et.' };
    }
  }
  return { title: 'Hata', description: 'Bir hata oluştu. Lütfen tekrar dene.' };
}

/** Sunucu yanıt vermediyse (ağ hatası / zaman aşımı) true. */
export function isNetworkError(err: unknown) {
  return err instanceof AxiosError && !err.response;
}
