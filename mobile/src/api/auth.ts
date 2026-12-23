import type { AccentChoice, SuccessResponse, User } from '@/types/api';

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

async function saveSession({ userData, accessToken, refreshToken }: LoginResponse): Promise<User> {
  if (!accessToken || !refreshToken) {
    // Sunucu X-Client-Type başlığını tanımıyorsa token gövdede gelmez.
    throw new Error('Sunucu mobil oturum token’larını döndürmedi.');
  }
  await tokenStore.save({ accessToken, refreshToken });
  return userData;
}

export async function login(email: string, password: string): Promise<User> {
  const res = await api.post<LoginResponse>('/users/login', { email: email.trim(), password });
  return saveSession(res.data);
}

// Hesap yoksa sunucu açar. password yalnızca aynı e-postalı mevcut hesabı bağlarken gönderilir.
export async function loginWithGoogle(credential: string, password?: string): Promise<User> {
  const res = await api.post<LoginResponse>('/users/google', { credential, password });
  return saveSession(res.data);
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

// --- Hesap (Profilim / Ayarlar) ---------------------------------------------

export type ProfileInput = Partial<Pick<User, 'firstName' | 'lastName' | 'email'>>;

// Yalnızca değişen alanlar gönderilir (web ile aynı).
export async function updateProfile(input: ProfileInput): Promise<User> {
  const res = await api.patch<SuccessResponse<{ user: User }>>('/users/update-profile', input);
  return res.data.data.user;
}

// Şifresi olmayan (Google) hesapta mevcut şifre gönderilmez.
export async function changePassword(currentPassword: string | undefined, newPassword: string): Promise<void> {
  await api.patch('/users/update-password', { currentPassword, newPassword });
}

export type SettingsInput = { dailyWordCount: number; accentChoice: AccentChoice; showOnLeaderboard: boolean };

export async function updateSettings(input: SettingsInput): Promise<User> {
  const res = await api.put<SuccessResponse<{ user: User }>>('/users/update-settings', input);
  return res.data.data.user;
}

// Hesap ve tüm veriler sunucuda silinir; refresh token'lar da onunla birlikte gider.
export async function deleteAccount(userId: string): Promise<void> {
  await api.delete(`/users/delete/${userId}`);
  await tokenStore.clear();
}
