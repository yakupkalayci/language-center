import type { ConfigContext, ExpoConfig } from 'expo/config';

// app.json'a ek olarak: iOS istemci kimliği tanımlıysa Google'ın geri dönüş URL şemasını
// (ters çevrilmiş istemci kimliği) Info.plist'e ekler. Android ek yapılandırma istemez.
const CLIENT_ID_SUFFIX = '.apps.googleusercontent.com';

export default ({ config }: ConfigContext): ExpoConfig => {
  const plugins = [...(config.plugins ?? [])];
  const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID?.trim();

  if (iosClientId) {
    if (!iosClientId.endsWith(CLIENT_ID_SUFFIX)) {
      throw new Error(`EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID "${CLIENT_ID_SUFFIX}" ile bitmeli.`);
    }
    const iosUrlScheme = `com.googleusercontent.apps.${iosClientId.slice(0, -CLIENT_ID_SUFFIX.length)}`;
    plugins.push(['@react-native-google-signin/google-signin', { iosUrlScheme }]);
  }

  return { ...config, plugins } as ExpoConfig;
};
