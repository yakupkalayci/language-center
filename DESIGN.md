# My Language Center — Tasarım Dili

Web sitesi (`client/`), ileride yapılacak mobil uygulama ve Instagram içerikleri bu tek tasarım dilini paylaşır. Yönetim paneli (`dashboard/`) bu kapsamın dışındadır.

**Tek kaynak:** [`client/src/theme/tokens.js`](client/src/theme/tokens.js). Renk, boşluk, yazı ve köşe değerleri yalnızca orada tanımlanır. Chakra teması bu dosyadan türetilir. React Native / Expo uygulaması da aynı dosyayı olduğu gibi içe aktarabilir, çünkü dosyada yalnızca düz JS değerleri vardır.

## İlkeler

1. **Sade.** Her ekranda tek bir ana eylem vardır ve bu eylem `primary` butondur. Diğer butonlar `outline`, `secondary` ya da `ghost` olur.
2. **Önce mobil.** Dokunma hedefleri en az 44 px'tir. Masaüstü düzeni, mobil düzenin genişletilmiş hâlidir.
3. **Sakin yüzeyler, tek vurgu.** Arka plan açık gri (`ink.50`), kartlar beyazdır. Renk yalnızca eylemlerde ve önemli anlarda kullanılır.
4. **Samimi Türkçe.** "sen" diliyle, kısa cümlelerle yazılır. Buton metinleri fiille başlar: "Kelime ekle", "Tekrara başla".

## Renkler

| Rol | Token | Hex | Kullanım |
| --- | --- | --- | --- |
| Marka | `brand.600` | `#5845DE` | Ana butonlar, aktif sekme, bağlantılar |
| Marka koyu | `brand.700` | `#4636B8` | Hover, yumuşak buton metni |
| Marka yumuşak | `brand.50` | `#F3F2FF` | Aktif menü arka planı, ikon çipleri, rozetler |
| Vurgu | `accent.500` | `#F7673A` | Küçük vurgular, gradyan sonu, kutlama anları (az kullan) |
| Metin | `ink.900` | `#15142B` | Başlıklar ve gövde metni |
| İkincil metin | `ink.500` | `#75748C` | Açıklamalar |
| Kenarlık | `ink.100` / `ink.200` | `#EEEEF5` / `#E1E0EC` | Kart ve input kenarları |
| Arka plan | `ink.50` | `#F6F6FB` | Uygulama zemini |
| Başarı / Hata | `success.500` / `danger.500` | `#1F9D68` / `#E5484D` | Durum bildirimleri |

**Gradyan (hero / CTA):** `135°`, `brand.700 → brand.500 → accent.400`. Uygulama içinde yalnızca "Bugünün tekrarı" kartında kullanılır.

## Tipografi

**Plus Jakarta Sans** (400–800). Bu font Google Fonts'ta ve mobil tarafta `@expo-google-fonts/plus-jakarta-sans` paketinde bulunur.

| Stil | Boyut / satır yüksekliği | Ağırlık |
| --- | --- | --- |
| Display (landing hero) | 64/64 | 800, `-0.035em` |
| Sayfa başlığı | 30/36 (mobil 24) | 800, `-0.02em` |
| Kart başlığı | 16–20 | 800 |
| Gövde | 16/24 | 400–500 |
| Küçük / etiket | 13–14 | 600 |
| Eyebrow | 13, BÜYÜK HARF, `0.08em` | 700 |

## Boşluk, köşe, gölge

- **Boşluk:** 4 px tabanlıdır (`4, 8, 12, 16, 20, 24, 32, 48, 64`). Kart iç boşluğu mobilde 16–20, masaüstünde 24 px'tir.
- **Köşe:** input 12, ikon çipi 12–14, kart 20, modal 24, alt sayfa (bottom sheet) 28 px. Butonlar hap (pill) şeklindedir.
- **Gölge:** kartlarda neredeyse görünmez (`sm`) bir gölge ve 1 px kenarlık olur. Hover'da `md` gölge ve 2 px yükselme eklenir.

## Bileşenler

| Bileşen | Web | Mobil karşılığı |
| --- | --- | --- |
| Buton | `variant`: `primary`, `secondary` (yumuşak), `outline`, `ghost`, `light`, `danger`, `accent`. Boylar 36 / 44 / 52 px | `Pressable` + aynı varyantlar |
| Kart | `layerStyle="card"` / `"cardInteractive"` | `View` ile beyaz zemin, 20 radius, 1 px `ink.100` kenarlık |
| İkon çipi | `layerStyle="iconChip"` (44×44, `brand.50`) | Aynı |
| Input | 48 px yükseklik, 12 radius, odakta `brand.100` halkası | `TextInput` için aynı ölçüler |
| Kelime satırı | Sol: kelime ve anlamı, sağ: dinle butonu | `FlatList` satırı |
| Kelime kartı (mobil liste) | Kelime, tür rozeti, anlam, örnek, eylemler | Aynı |
| Flashcard (günlük tekrar) | `DailyWordsModal`: ilerleme çubuğu, tür rozeti, büyük kelime, dinle butonu, Önceki/Sonraki | Uygulamanın ana ekranı |

## Gezinme (web ↔ mobil)

Web paneli, mobil uygulamanın navigasyonunu birebir taklit eder:

- **Alt sekme çubuğu (mobil web ve mobil uygulama):** Ana sayfa · Kelimeler · İlerleme · Oyunlar · Menü
- **Menü:** alt sayfa (bottom sheet) olarak açılır. Günün, haftanın ve ayın kelimeleri, Film & dizi, Ayarlar, Profil ve Çıkış burada bulunur.
- **Masaüstü:** aynı öğeler sol kenar çubuğunda yer alır.

Tanım tek yerdedir: [`client/src/layouts/default-layout/nav/navItems.js`](client/src/layouts/default-layout/nav/navItems.js). `tab: true` olan öğeler alt sekme çubuğunda görünür.

## Logo

- `client/public/logo-mark.svg` sadece işareti içerir. Favicon, uygulama ikonu ve Instagram profil fotoğrafı için kullanılır.
- `<Logo />` bileşeni işareti ve "My Language **Center**" yazısını birlikte gösterir.
- Koyu zemin üzerinde `<Logo inverted />` kullanılır.

## Instagram

Profil ve gönderiler sitedeki ve uygulamadaki görünümle aynı olmalı ki kitle markayı tanısın.

- **Profil fotoğrafı:** `logo-mark.svg`, `brand.50` zemin üzerinde ortalanmış hâliyle kullanılır.
- **Gönderi şablonları (1080×1350):**
  1. **Günün kelimesi:** beyaz flashcard ve `ink.50` zemin. Kelime 120 px / 800 ağırlıkla yazılır. Tür rozeti (`brand.50` zemin, `brand.700` yazı), Türkçe anlam ve tek bir örnek cümle eklenir. Bu düzen uygulamadaki günlük tekrar ekranının aynısıdır.
  2. **Karıştırılan kelimeler / ipucu:** marka gradyanı zemin, beyaz başlık ve en fazla 3 madde.
  3. **Mini quiz (carousel):** 1. slaytta soru, 2. slaytta cevap ve "Uygulamada kaydet" çağrısı.
- **Metin:** başlıklarda 800 ağırlık kullanılır. Görselde en fazla 2 renk olur (marka ve nötr). Turuncu vurgu yalnızca tek bir kelimeyi işaretlemek için kullanılır.
- **Link:** Instagram hesabı açıldığında adresi `client/src/common/constants/social.js` dosyasına yaz. Footer'daki link o zaman otomatik olarak görünür.
