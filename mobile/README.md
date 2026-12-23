# My Language Center — Mobil uygulama

iOS ve Android için Expo (React Native) uygulaması. Planı ve aşamaları kök [README](../README.md#mobile-app) dosyasında bulabilirsin.

## Kurulum

```bash
cd mobile
npm install
cp .env.example .env   # EXPO_PUBLIC_API_URL'i ayarla
```

API'nin çalışıyor olması gerekir (kök README, "Local development").

**iOS için:** Expo SDK 58, **Xcode 26.4 veya üstünü** ister. Daha eski Xcode'da `expo-modules-jsi` derlenmez (`sending 'slot' risks causing data races`). CocoaPods, kabuk UTF-8 yerel ayarıyla çalışmazsa çöker. Gerekirse komutlardan önce `export LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8` çalıştır.

| Ortam | `EXPO_PUBLIC_API_URL` |
| --- | --- |
| iOS Simulator | `http://localhost:3000/api` |
| Android Emulator | `http://10.0.2.2:3000/api` |
| Gerçek cihaz | `http://<bilgisayarın-yerel-IP'si>:3000/api` |

## Çalıştırma

```bash
npx expo run:ios       # development build (Xcode gerekir)
npx expo run:android   # Android Studio + SDK gerekir
npx expo start         # Metro'yu başlatır
```

**Android için:** JDK 17 ve Android SDK gerekir (`compileSdk 37`, `build-tools 37.0.0`, NDK 27.1). `JAVA_HOME` ve `ANDROID_HOME` tanımlı olmalı. Emülatörde `localhost` adresinin bilgisayarı göstermesi için `adb reverse tcp:3000 tcp:3000` çalıştır. Bunu istemezsen API adresi olarak `10.0.2.2` kullan.

Android SDK kurulu değilse Expo'nun bulut derlemesi (EAS) kullanılabilir.

## Google ile giriş

İstemci kimlikleri `.env` içinde tanımlı değilse Google düğmesi gösterilmez. Kimliklerin nasıl oluşturulacağı kök [README](../README.md#google-sign-in-optional) dosyasında.

| Değişken | Değer |
| --- | --- |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` | "Web application" istemcisi (iki platformda da gerekir; sunucudaki `GOOGLE_CLIENT_IDS` ile aynı) |
| `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` | "iOS" istemcisi. `app.config.ts` bundan geri dönüş URL şemasını üretir |

- Native modül içerdiği için kurulumdan ve iOS kimliği değiştikten sonra `npx expo prebuild --clean` ve yeniden derleme gerekir.
- Android'de ayrıca imza sertifikasının SHA-1'iyle bir "Android" istemcisi oluşturulmalı; yoksa giriş `DEVELOPER_ERROR` verir. Yerel derlemenin SHA-1'i: `keytool -list -v -keystore android/app/debug.keystore -alias androiddebugkey -storepass android`. EAS için: `npx eas-cli@latest credentials`.
- EAS derlemelerinde bu değişkenleri de `eas env:create` ile tanımla.

## Bulut derlemesi (EAS)

`eas.json` üç profil tanımlar:

| Profil | Çıktı | Kullanım |
| --- | --- | --- |
| `simulator` | iOS Simulator için `.app` | Xcode'suz deneme |
| `preview` | Android `.apk`, iOS ad hoc | Test cihazlarına dağıtım |
| `production` | Mağaza paketleri (AAB / IPA) | App Store ve Google Play; sürüm numarası EAS'te otomatik artar |

```bash
npx eas-cli@latest build --profile preview --platform android
```

API adresi derlemeye gömülür: her ortam (`development`, `preview`, `production`) için EAS'te `EXPO_PUBLIC_API_URL` değişkenini tanımla (`npx eas-cli@latest env:create`). Gerçek cihazda `localhost` çalışmaz; yayındaki API'nin adresini ver.

Uygulama simgesi ve açılış görseli web'deki `client/public/logo-mark.svg` işaretinden üretildi (`assets/`).

## Komutlar

| Komut | Açıklama |
| --- | --- |
| `npm run lint` | ESLint (`eslint-config-expo`) |
| `npm run typecheck` | TypeScript kontrolü |
| `npm test` | Jest (`jest-expo`) |

## Yapı

```text
src/
├── api/              # axios istemcisi, token deposu, uç noktalar, TanStack Query kancaları
├── app/              # Expo Router ekranları (her dosya bir ekran)
│   ├── giris.tsx     # Oturum yokken tek ekran
│   └── (app)/        # Oturum açıkken: menüden açılan sayfalar (yığın), oyun/[id], paket/[id], koleksiyon/[id];
│                     # kelime-formu, koleksiyon-formu, sifre-degistir (modal)
│       └── (tabs)/   # Ana sayfa, Kelimeler, İlerleme, Oyunlar + Menü
├── components/
│   ├── navigation/   # Sekme düğmesi, menü çekmecesi
│   └── ui/           # AppText, Button, Card, Input, SearchField, Badge, IconChip, Alert, SegmentedControl, Screen
├── config/env.ts     # EXPO_PUBLIC_ değişkenleri
├── features/         # Ekrana özel bileşenler ve saf mantık
│   ├── auth/         # Google düğmesi, mevcut hesabı Google'a bağlama formu
│   ├── account/      # Ayarlar, Profilim, şifre değiştirme, hesabı silme
│   ├── games/        # Beş kelime oyunu, ortak kurulum/ilerleme/sonuç ekranları, oyun mantığı (karıştırma ve
│   │                 # cevap karşılaştırma client/src'den)
│   ├── home/         # Ana sayfa kartları, selamlama/özet hesapları
│   ├── leaderboard/  # Sıralama: dönem seçimi, kendi sıran, ilk 20, puanlama
│   ├── learned/      # Öğrendiklerim: aralık seçimi, günlük çubuk grafik (View ile), öğrenilmedi işaretleme
│   ├── media/        # Film & dizi: hazır paket afişleri, koleksiyonlar, koleksiyon kelimeleri
│   ├── packs/        # Kelime paketleri ve paket kelimelerini seçme (dizi/film paketleri de kullanır)
│   ├── review/       # Günlük tekrar: kelime kartı, Biliyorum / Tekrar göster, bitiş özeti
│   └── words/        # Kelime listesi (arama + sonsuz kaydırma), kart, ekle/güncelle formu, seslendirme
├── lib/              # Form kuralları (web ile ortak), Google hesap seçici, useDebouncedValue
├── navigation/       # Menü listesi: client/src/layouts/default-layout/nav/navItems.js'den
├── store/            # Zustand: oturum durumu
└── theme/            # client/src/theme/tokens.js'den türetilen RN stilleri ve fontlar
```

## Oturum

- Giriş isteği `X-Client-Type: mobile` başlığıyla gider; sunucu token'ları yanıt gövdesinde döner.
- Access ve refresh token cihazın güvenli deposunda (Keychain / Keystore) tutulur, isteklerde `Authorization: Bearer` olarak gönderilir.
- 401 alınca `src/api/client.ts` tek bir `/users/refresh` isteği atar (aynı anda gelen 401'ler onu bekler) ve isteği tekrarlar. Refresh reddedilirse oturum silinir ve giriş ekranına dönülür. Ağ hatasında oturum korunur.
- Açılışta kayıtlı oturum varsa `/users/me` ile doğrulanır. Sunucuya ulaşılamazsa "Tekrar dene" ekranı gösterilir.

Tasarım token'larının, form kurallarının ve menü listesinin tek kaynağı web istemcisidir (`client/src/theme/tokens.js`, `client/src/common/constants/`, `client/src/layouts/default-layout/nav/navItems.js`). Menü adresleri mobil rotalarla aynıdır; yalnızca web'deki `/panel` mobilde `/` olur. Metro bu klasörleri izler (`metro.config.js`), değerler kopyalanmaz. Kurallar için [DESIGN.md](../DESIGN.md) dosyasına bak.
