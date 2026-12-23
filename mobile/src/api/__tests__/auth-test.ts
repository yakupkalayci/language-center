import { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from 'axios';

import { loginWithGoogle } from '../auth';
import { api } from '../client';
import { getErrorMessage, getErrorReason } from '../errors';
import { tokenStore } from '../tokens';

jest.mock('expo-secure-store', () => {
  const store = new Map<string, string>();
  return {
    getItemAsync: jest.fn(async (k: string) => store.get(k) ?? null),
    setItemAsync: jest.fn(async (k: string, v: string) => void store.set(k, v)),
    deleteItemAsync: jest.fn(async (k: string) => void store.delete(k)),
  };
});

function mockResponse(status: number, data: unknown) {
  const calls: InternalAxiosRequestConfig[] = [];
  const adapter: AxiosAdapter = async (config) => {
    calls.push(config);
    const response = { status, data, statusText: String(status), headers: {}, config };
    if (status >= 400) throw new AxiosError('Request failed', String(status), config, null, response);
    return response;
  };
  api.defaults.adapter = adapter;
  return calls;
}

describe('loginWithGoogle', () => {
  beforeEach(() => tokenStore.clear());

  it('ID token’ı gönderir ve oturum token’larını saklar', async () => {
    const user = { id: 'u1', email: 'a@example.test', hasPassword: false };
    const calls = mockResponse(200, { status: 'success', userData: user, accessToken: 'acc', refreshToken: 'ref' });

    await expect(loginWithGoogle('google-id-token')).resolves.toEqual(user);

    expect(calls[0].url).toBe('/users/google');
    expect(JSON.parse(calls[0].data)).toEqual({ credential: 'google-id-token' });
    expect(await tokenStore.getRefreshToken()).toBe('ref');
  });

  it('bağlama gerektiğinde hata kodu okunur ve oturum açılmaz', async () => {
    mockResponse(409, {
      status: 'error',
      error: { title: 'Bu e-posta zaten kayıtlı', description: 'Şifreni gir.', reason: 'GOOGLE_LINK_REQUIRED' },
    });

    const err = await loginWithGoogle('google-id-token').catch((e: unknown) => e);

    expect(getErrorReason(err)).toBe('GOOGLE_LINK_REQUIRED');
    expect(getErrorMessage(err).title).toBe('Bu e-posta zaten kayıtlı');
    expect(await tokenStore.getRefreshToken()).toBeNull();
  });

  it('geçersiz Google kimliğindeki 401’de refresh denemez', async () => {
    const calls = mockResponse(401, {});
    await expect(loginWithGoogle('x')).rejects.toBeInstanceOf(AxiosError);
    expect(calls).toHaveLength(1);
  });
});
