import type { SuccessResponse, User } from '@/types/api';

import { api } from './client';
import { tokenStore } from './tokens';

type LoginResponse = {
  status: 'success';
  userData: User;
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresIn: number;
};

export type RegisterInput = { firstName: string; lastName: string; email: string; password: string };

export async function login(email: string, password: string): Promise<User> {
  const res = await api.post<LoginResponse>('/users/login', { email: email.trim(), password });
  const { userData, accessToken, refreshToken } = res.data;
  if (!accessToken || !refreshToken) {
    // Sunucu X-Client-Type başlığını tanımıyorsa token gövdede gelmez.
    throw new Error('Sunucu mobil oturum token’larını döndürmedi.');
  }
  await tokenStore.save({ accessToken, refreshToken });
  return userData;
}

// Kayıt oturum açmaz (web ile aynı): ardından login çağrılır.
export async function register(input: RegisterInput): Promise<void> {
  await api.post('/users/register', {
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    email: input.email.trim(),
    password: input.password,
  });
}

export async function fetchMe(): Promise<User> {
  const res = await api.get<SuccessResponse<{ user: User }>>('/users/me');
  return res.data.data.user;
}

// Sunucudaki refresh token'ı iptal eder; ağ hatası olsa da yerel oturum silinir.
export async function logout(): Promise<void> {
  const refreshToken = await tokenStore.getRefreshToken();
  try {
    if (refreshToken) {
      await api.post('/users/logout', { refresh_token: refreshToken });
    }
  } finally {
    await tokenStore.clear();
  }
}
