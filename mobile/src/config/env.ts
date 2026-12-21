// EXPO_PUBLIC_ değişkenleri paket oluşturulurken koda gömülür; yalnızca nokta
// erişimiyle okunur. Gizli bilgi koymayın, bu değerler uygulamanın içinde görünür.
const apiUrl = process.env.EXPO_PUBLIC_API_URL;

if (!apiUrl && __DEV__) {
  console.warn('EXPO_PUBLIC_API_URL tanımlı değil. mobile/.env.example dosyasını .env olarak kopyalayın.');
}

export const env = {
  // Varsayılan: iOS Simulator için yerel API. Gerçek cihazda bilgisayarın yerel ağ IP'sini kullanın.
  apiUrl: (apiUrl || 'http://localhost:3000/api').replace(/\/+$/, ''),
};
