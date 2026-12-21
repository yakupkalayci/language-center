import axios, { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from 'axios';

import { api, refreshAccessToken, SessionExpiredError, setSessionExpiredHandler } from '../client';
import { tokenStore } from '../tokens';

jest.mock('expo-secure-store', () => {
  const store = new Map<string, string>();
  return {
    getItemAsync: jest.fn(async (k: string) => store.get(k) ?? null),
    setItemAsync: jest.fn(async (k: string, v: string) => void store.set(k, v)),
    deleteItemAsync: jest.fn(async (k: string) => void store.delete(k)),
  };
});

type Handler = (config: InternalAxiosRequestConfig) => { status: number; data: unknown };

// Gerçek ağ yerine sahte bir sunucu: hem `api` hem refresh'teki ayrı axios.post bunu kullanır.
function mockServer(handler: Handler) {
  const adapter: AxiosAdapter = async (config) => {
    const { status, data } = handler(config);
    const response = { status, data, statusText: String(status), headers: {}, config };
    if (status >= 400) {
      throw new AxiosError('Request failed', String(status), config, null, response);
    }
    return response;
  };
  api.defaults.adapter = adapter;
  axios.defaults.adapter = adapter;
}

const path = (config: InternalAxiosRequestConfig) => (config.url ?? '').replace(/^https?:\/\/[^/]+\/api/, '');

describe('api client', () => {
  beforeEach(async () => {
    await tokenStore.save({ accessToken: 'old-access', refreshToken: 'refresh-1' });
    setSessionExpiredHandler(null);
  });

  it('access token’ı Bearer olarak ve mobil başlığıyla gönderir', async () => {
    let seen: InternalAxiosRequestConfig | undefined;
    mockServer((config) => {
      seen = config;
      return { status: 200, data: { ok: true } };
    });

    await api.get('/users/me');

    expect(seen?.headers.Authorization).toBe('Bearer old-access');
    expect(seen?.headers['X-Client-Type']).toBe('mobile');
  });

  it('aynı anda gelen 401’lerde tek bir refresh isteği atar ve istekleri tekrarlar', async () => {
    let refreshCalls = 0;
    mockServer((config) => {
      if (path(config) === '/users/refresh') {
        refreshCalls += 1;
        expect(JSON.parse(config.data)).toEqual({ refresh_token: 'refresh-1' });
        return { status: 200, data: { status: 'success', data: { accessToken: 'new-access', refreshToken: 'refresh-2' } } };
      }
      const ok = config.headers.Authorization === 'Bearer new-access';
      return ok ? { status: 200, data: { url: config.url } } : { status: 401, data: {} };
    });

    const results = await Promise.all([api.get('/words'), api.get('/leaderboard'), api.get('/users/me')]);

    expect(refreshCalls).toBe(1);
    expect(results.map((r) => r.status)).toEqual([200, 200, 200]);
    expect(await tokenStore.getRefreshToken()).toBe('refresh-2');
  });

  it('refresh reddedilirse token’ları siler ve oturum bitti bildirir', async () => {
    const onExpired = jest.fn();
    setSessionExpiredHandler(onExpired);
    mockServer(() => ({ status: 401, data: {} }));

    await expect(api.get('/words')).rejects.toBeInstanceOf(SessionExpiredError);

    expect(onExpired).toHaveBeenCalledTimes(1);
    expect(await tokenStore.getRefreshToken()).toBeNull();
  });

  it('ağ hatasında oturumu silmez', async () => {
    const onExpired = jest.fn();
    setSessionExpiredHandler(onExpired);
    const adapter: AxiosAdapter = async (config) => {
      if (path(config) === '/users/refresh') throw new AxiosError('Network Error', 'ERR_NETWORK', config);
      throw new AxiosError('Unauthorized', '401', config, null, {
        status: 401,
        data: {},
        statusText: '401',
        headers: {},
        config,
      });
    };
    api.defaults.adapter = adapter;
    axios.defaults.adapter = adapter;

    await expect(api.get('/words')).rejects.toBeInstanceOf(AxiosError);

    expect(onExpired).not.toHaveBeenCalled();
    expect(await tokenStore.getRefreshToken()).toBe('refresh-1');
  });

  it('giriş isteğindeki 401’de refresh denemez', async () => {
    let refreshCalls = 0;
    mockServer((config) => {
      if (path(config) === '/users/refresh') refreshCalls += 1;
      return { status: 401, data: {} };
    });

    await expect(api.post('/users/login', {})).rejects.toBeInstanceOf(AxiosError);
    expect(refreshCalls).toBe(0);
  });

  it('refresh token yoksa SessionExpiredError fırlatır', async () => {
    await tokenStore.clear();
    await expect(refreshAccessToken()).rejects.toBeInstanceOf(SessionExpiredError);
  });
});
