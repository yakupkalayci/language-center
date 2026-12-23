import { GoogleSignin, isErrorWithCode, isSuccessResponse, statusCodes } from '@react-native-google-signin/google-signin';
import { Platform } from 'react-native';

import { env } from '@/config/env';

import { GoogleSignInError } from './googleError';

const { googleWebClientId, googleIosClientId } = env;

// ID token'ın hedefi (aud) web istemcisidir; iOS ayrıca kendi istemci kimliğini ister.
export const isGoogleSignInAvailable =
  Boolean(googleWebClientId) && (Platform.OS === 'android' || (Platform.OS === 'ios' && Boolean(googleIosClientId)));

let configured = false;

/** Google hesap seçicisini açar. Sunucuya gönderilecek ID token'ı, kullanıcı vazgeçerse null döner. */
export async function requestGoogleCredential(): Promise<string | null> {
  if (!configured) {
    GoogleSignin.configure({ webClientId: googleWebClientId, iosClientId: googleIosClientId });
    configured = true;
  }

  try {
    await GoogleSignin.hasPlayServices();
    // Önceki seçim hatırlanmasın: her girişte hesap seçilebilsin.
    await GoogleSignin.signOut();
    const response = await GoogleSignin.signIn();
    if (!isSuccessResponse(response)) return null;
    if (!response.data.idToken) throw new GoogleSignInError('Google kimlik bilgisi alınamadı. Lütfen tekrar dene.');
    return response.data.idToken;
  } catch (err) {
    if (err instanceof GoogleSignInError) throw err;
    if (isErrorWithCode(err)) {
      if (err.code === statusCodes.SIGN_IN_CANCELLED || err.code === statusCodes.IN_PROGRESS) return null;
      if (err.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        throw new GoogleSignInError('Google Play Hizmetleri bu cihazda yok ya da güncel değil.');
      }
      if (__DEV__) console.warn('Google sign-in:', err.code, err.message);
    }
    throw new GoogleSignInError('Google ile giriş tamamlanamadı. Lütfen tekrar dene.');
  }
}
