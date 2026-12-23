import axios, { AxiosError, type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios';

import { env } from '@/config/env';

import { tokenStore } from './tokens';

// "X-Client-Type: mobile": sunucu token'ları çerez yerine yanıt gövdesinde de döner
// (server/api/lib/session.js). Diğer isteklerde zararsızdır.
const BASE_HEADERS = {
  'Content-Type': 'application/json',
  'X-Client-Type': 'mobile',
  Culture: 'Tr',
};

// eslint-disable-next-line import/no-named-as-default-member -- axios.create belgelenmiş kullanım
export const api = axios.create({
  baseURL: env.apiUrl,
  headers: BASE_HEADERS,
  timeout: 15_000,
});

// Bu yollarda 401 "oturum bitti" anlamına gelmez; yenileme denenmez.
const AUTH_PATHS = ['/users/login', '/users/google', '/users/register', '/users/refresh', '/users/logout'];

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

let onSessionExpired: (() => void) | null = null;

/** Oturum yenilenemediğinde çağrılır (auth store çıkış yapar). */
export function setSessionExpiredHandler(handler: (() => void) | null) {
  onSessionExpired = handler;
}

export class SessionExpiredError extends Error {
  constructor() {
    super('Oturum süresi doldu.');
    this.name = 'SessionExpiredError';
  }
}

let refreshPromise: Promise<string> | null = null;

/**
 * Refresh token ile yeni bir access token alır. Aynı anda gelen 401'ler tek bir
 * yenileme isteğini bekler: sunucu refresh token'ı her kullanımda döndürür, paralel
 * yenileme ikinci isteği "yeniden kullanım" olarak reddeder.
 */
export function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const refreshToken = await tokenStore.getRefreshToken();
      if (!refreshToken) throw new SessionExpiredError();

      try {
        // Interceptor'lardan geçmesin diye ayrı bir axios çağrısı.
        const res = await axios.post(
          `${env.apiUrl}/users/refresh`,
          { refresh_token: refreshToken },
          { headers: BASE_HEADERS, timeout: 15_000 },
        );
        const { accessToken, refreshToken: nextRefresh } = res.data?.data ?? {};
        if (!accessToken || !nextRefresh) throw new SessionExpiredError();
        await tokenStore.save({ accessToken, refreshToken: nextRefresh });
        return accessToken as string;
      } catch (err) {
        // Yalnızca sunucu token'ı reddettiyse oturum biter; ağ hatasında token'lar korunur.
        if (err instanceof SessionExpiredError || (err instanceof AxiosError && err.response?.status === 401)) {
          throw new SessionExpiredError();
        }
        throw err;
      }
    })().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

api.interceptors.request.use(async (config) => {
  const token = await tokenStore.getAccessToken();
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;
    const isAuthPath = AUTH_PATHS.some((path) => original?.url?.startsWith(path));

    if (error.response?.status !== 401 || !original || original._retried || isAuthPath) {
      throw error;
    }

    original._retried = true;
    try {
      const token = await refreshAccessToken();
      original.headers.Authorization = `Bearer ${token}`;
    } catch (refreshError) {
      if (refreshError instanceof SessionExpiredError) {
        await tokenStore.clear();
        onSessionExpired?.();
      }
      throw refreshError;
    }
    return api(original as AxiosRequestConfig);
  },
);
