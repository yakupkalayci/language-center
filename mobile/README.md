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

Android SDK kurulu değilse Expo'nun bulut derlemesi kullanılabilir: `npx eas-cli@latest build --profile preview --platform android`.

## Komutlar

| Komut | Açıklama |
| --- | --- |
| `npm run lint` | ESLint (`eslint-config-expo`) |
| `npm run typecheck` | TypeScript kontrolü |
| `npm test` | Jest (`jest-expo`) |

## Yapı

```text
src/
├── app/              # Expo Router ekranları (her dosya bir ekran)
├── components/ui/    # AppText, Button, Card, Input, Badge, IconChip, Screen
├── config/env.ts     # EXPO_PUBLIC_ değişkenleri
└── theme/            # client/src/theme/tokens.js'den türetilen RN stilleri ve fontlar
```

Tasarım token'larının tek kaynağı `client/src/theme/tokens.js` dosyasıdır. Metro bu klasörü izler (`metro.config.js`), değerler kopyalanmaz. Kurallar için [DESIGN.md](../DESIGN.md) dosyasına bak.
