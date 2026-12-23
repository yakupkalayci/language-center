// EXPO_PUBLIC_ değişkenleri paket oluşturulurken koda gömülür; yalnızca nokta
// erişimiyle okunur. Gizli bilgi koymayın, bu değerler uygulamanın içinde görünür.
const apiUrl = process.env.EXPO_PUBLIC_API_URL;

if (!apiUrl && __DEV__) {
  console.warn('EXPO_PUBLIC_API_URL tanımlı değil. mobile/.env.example dosyasını .env olarak kopyalayın.');
}

export const env = {
  // Google OAuth istemci kimlikleri (gizli değildir). Boşsa Google ile giriş düğmesi gösterilmez.
  googleWebClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim() || undefined,
  googleIosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID?.trim() || undefined,
  // Varsayılan: iOS Simulator için yerel API. Gerçek cihazda bilgisayarın yerel ağ IP'sini kullanın.
  apiUrl: (apiUrl || 'http://localhost:3000/api').replace(/\/+$/, ''),
};
