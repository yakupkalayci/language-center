import { create } from 'zustand';

import * as authApi from '@/api/auth';
import { SessionExpiredError, setSessionExpiredHandler } from '@/api/client';
import { isNetworkError } from '@/api/errors';
import { tokenStore } from '@/api/tokens';
import type { User } from '@/types/api';

/**
 * loading: açılışta oturum kontrol ediliyor (splash açık kalır)
 * offline: token var ama sunucuya ulaşılamadı; kullanıcı tekrar deneyebilir
 */
export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'offline';

type AuthState = {
  status: AuthStatus;
  user: User | null;
  bootstrap: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<User>;
  signInWithGoogle: (credential: string, password?: string) => Promise<User>;
  signUp: (input: authApi.RegisterInput) => Promise<User>;
  signOut: () => Promise<void>;
  setUser: (user: Partial<User>) => void;
  /** Sunucu oturumu reddettiğinde yerel durumu temizler (istek atmaz). */
  clearSession: () => void;
};

export const useAuthStore = create<AuthState>((set, get) => ({
  status: 'loading',
  user: null,

  bootstrap: async () => {
    set({ status: 'loading' });
    const refreshToken = await tokenStore.getRefreshToken();
    if (!refreshToken) {
      set({ status: 'unauthenticated', user: null });
      return;
    }
    try {
      // Access token dolmuşsa client.ts 401'de kendisi yeniler.
      const user = await authApi.fetchMe();
      set({ status: 'authenticated', user });
    } catch (err) {
      if (isNetworkError(err)) {
        set({ status: 'offline' });
        return;
      }
      if (!(err instanceof SessionExpiredError)) {
        await tokenStore.clear();
      }
      set({ status: 'unauthenticated', user: null });
    }
  },

  signIn: async (email, password) => {
    const user = await authApi.login(email, password);
    set({ status: 'authenticated', user });
    return user;
  },

  signInWithGoogle: async (credential, password) => {
    const user = await authApi.loginWithGoogle(credential, password);
    set({ status: 'authenticated', user });
    return user;
  },

  signUp: async (input) => {
    await authApi.register(input);
    return get().signIn(input.email, input.password);
  },

  signOut: async () => {
    try {
      await authApi.logout();
    } catch {
      // Sunucuya ulaşılamasa da yerel oturum silindi (logout içinde finally).
    }
    set({ status: 'unauthenticated', user: null });
  },

  setUser: (patch) => {
    const current = get().user;
    if (current) set({ user: { ...current, ...patch } });
  },

  clearSession: () => set({ status: 'unauthenticated', user: null }),
}));

// Herhangi bir istekte refresh token reddedilirse giriş ekranına dön.
setSessionExpiredHandler(() => useAuthStore.getState().clearSession());
