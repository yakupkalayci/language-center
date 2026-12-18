// Uygulama içi gezinme — mobil uygulamadaki tab/drawer yapısıyla birebir.
export const NAV_ITEMS = [
  { label: "Ana sayfa", short: "Ana sayfa", href: "/panel", icon: "home", tab: true },
  { label: "Tüm kelimeler", short: "Kelimeler", href: "/kelime-listesi", icon: "menu-book", tab: true },
  { label: "Günün kelimeleri", href: "/gunun-kelimeleri", icon: "calendar-day" },
  { label: "Haftanın kelimeleri", href: "/haftanin-kelimeleri", icon: "calendar-week" },
  { label: "Ayın kelimeleri", href: "/ayin-kelimeleri", icon: "calendar-month" },
  { label: "Kelime paketleri", href: "/kelime-paketleri", icon: "library-books" },
  { label: "Öğrendiklerim", short: "İlerleme", href: "/ogrenilen-kelimeler", icon: "leaderboard", tab: true },
  { label: "Sıralama", href: "/siralama", icon: "trophy" },
  { label: "Kelime oyunları", short: "Oyunlar", href: "/kelime-oyunlari", icon: "videogame", tab: true },
  { label: "Film & dizi kelimeleri", href: "/film-dizi-video-kelimeleri", icon: "video-library" },
];

export const ACCOUNT_ITEMS = [
  { label: "Ayarlar", href: "/ayarlar", icon: "settings" },
  { label: "Profilim", href: "/profilim", icon: "profile" },
];
