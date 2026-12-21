import * as SecureStore from 'expo-secure-store';

// Token'lar cihazın güvenli deposunda (iOS Keychain / Android Keystore) durur.
// Her istekte SecureStore'a gitmemek için bellekte de bir kopya tutulur.
const ACCESS_KEY = 'mlc.accessToken';
const REFRESH_KEY = 'mlc.refreshToken';

export type SessionTokens = { accessToken: string; refreshToken: string };

let accessToken: string | null = null;
let refreshToken: string | null = null;
let loaded = false;

async function ensureLoaded() {
  if (loaded) return;
  const [access, refresh] = await Promise.all([
    SecureStore.getItemAsync(ACCESS_KEY),
    SecureStore.getItemAsync(REFRESH_KEY),
  ]);
  accessToken = access;
  refreshToken = refresh;
  loaded = true;
}

export const tokenStore = {
  async getAccessToken() {
    await ensureLoaded();
    return accessToken;
  },

  async getRefreshToken() {
    await ensureLoaded();
    return refreshToken;
  },

  async save(tokens: SessionTokens) {
    accessToken = tokens.accessToken;
    refreshToken = tokens.refreshToken;
    loaded = true;
    await Promise.all([
      SecureStore.setItemAsync(ACCESS_KEY, tokens.accessToken),
      SecureStore.setItemAsync(REFRESH_KEY, tokens.refreshToken),
    ]);
  },

  async clear() {
    accessToken = null;
    refreshToken = null;
    loaded = true;
    await Promise.all([SecureStore.deleteItemAsync(ACCESS_KEY), SecureStore.deleteItemAsync(REFRESH_KEY)]);
  },
};
