/**
 * My Language Center — design tokens.
 *
 * Tek kaynak (single source of truth). Web (Chakra UI) teması bu dosyadan
 * türetilir; ileride React Native / Expo uygulaması da aynı dosyayı
 * kullanabilsin diye burada yalnızca düz JS değerleri (px sayıları, hex
 * renkler) tutulur — CSS'e özgü hiçbir şey yok.
 */

export const palette = {
  // Marka rengi — logodaki indigo tonundan türetildi.
  brand: {
    50: "#F3F2FF",
    100: "#E7E5FF",
    200: "#D0CCFF",
    300: "#ADA5FC",
    400: "#8B7FF7",
    500: "#6D5DEF",
    600: "#5845DE",
    700: "#4636B8",
    800: "#3A2E92",
    900: "#272063",
  },
  // Vurgu rengi — CTA, seri (streak), kutlama anları.
  accent: {
    50: "#FFF3EE",
    100: "#FFE2D6",
    200: "#FFC3AD",
    300: "#FFA07F",
    400: "#FF8259",
    500: "#F7673A",
    600: "#DC4F24",
    700: "#B23D1A",
  },
  // Nötr (metin, kenarlık, arka plan).
  ink: {
    0: "#FFFFFF",
    25: "#FBFBFE",
    50: "#F6F6FB",
    100: "#EEEEF5",
    200: "#E1E0EC",
    300: "#C9C8D8",
    400: "#A3A2B8",
    500: "#75748C",
    600: "#575670",
    700: "#3D3C57",
    800: "#26253D",
    900: "#15142B",
  },
  success: { 50: "#E9F8F1", 500: "#1F9D68", 600: "#17855A" },
  danger: { 50: "#FDEDEE", 500: "#E5484D", 600: "#C9373C" },
  warning: { 50: "#FFF6E5", 500: "#E89B14" },
};

// Anlamsal (semantic) renkler — bileşenler doğrudan bunları kullanmalı.
export const semantic = {
  bg: palette.ink[50],
  surface: palette.ink[0],
  surfaceMuted: palette.ink[25],
  border: palette.ink[200],
  borderSubtle: palette.ink[100],
  text: palette.ink[900],
  textMuted: palette.ink[500],
  textSubtle: palette.ink[400],
  primary: palette.brand[600],
  primaryHover: palette.brand[700],
  primarySoft: palette.brand[50],
  onPrimary: "#FFFFFF",
  accent: palette.accent[500],
  accentSoft: palette.accent[50],
};

// Gradyanlar: mobilde LinearGradient, webde CSS ile aynı durak noktaları.
export const gradients = {
  hero: { from: palette.brand[600], to: palette.brand[400], angle: 135 },
  sunset: { from: palette.brand[600], to: palette.accent[400], angle: 135 },
};

// 4 px tabanlı boşluk ölçeği.
export const spacing = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
  20: 80,
  24: 96,
};

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 28,
  full: 9999,
};

export const typography = {
  // Plus Jakarta Sans: Google Fonts'ta ve expo-google-fonts'ta mevcut.
  fontFamily: "Plus Jakarta Sans",
  weights: { regular: 400, medium: 500, semibold: 600, bold: 700, extrabold: 800 },
  // [fontSize, lineHeight] px — mobil ve web aynı ölçeği kullanır.
  scale: {
    caption: [12, 16],
    small: [14, 20],
    body: [16, 24],
    lead: [18, 28],
    title: [20, 28],
    h3: [24, 32],
    h2: [32, 40],
    h1: [44, 52],
    display: [60, 64],
  },
};

export const shadows = {
  sm: "0 1px 2px rgba(21, 20, 43, 0.06)",
  md: "0 4px 16px -4px rgba(21, 20, 43, 0.10)",
  lg: "0 16px 40px -12px rgba(39, 32, 99, 0.25)",
};

// Dokunma hedefi: iOS HIG / Material için minimum 44 px.
export const sizes = {
  touchTarget: 44,
  inputHeight: 48,
  buttonHeight: 44,
  buttonHeightLg: 52,
  sidebarWidth: 264,
  tabBarHeight: 64,
};

const tokens = { palette, semantic, gradients, spacing, radii, typography, shadows, sizes };
export default tokens;
