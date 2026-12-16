import { palette, semantic } from "./tokens";

export const colors = {
  brand: palette.brand,
  accent: palette.accent,
  ink: palette.ink,
  success: palette.success,
  danger: palette.danger,
  warning: palette.warning,

  // Eski anahtarlar: mevcut bileşenler bozulmasın diye yeni paletle eşlendi.
  base: {
    black: palette.ink[900],
    white: "#FFFFFF",
    gray: palette.ink[400],
  },
  alert: {
    success: palette.success[500],
    danger: palette.danger[500],
    danger2: palette.danger[600],
    error: palette.danger[500],
    warning: palette.warning[500],
  },
  primary: {
    purple: palette.brand[400],
    lilac: palette.brand[100],
    pink: palette.brand[600],
    info: palette.ink[700],
    blue: palette.brand[600],
    tinBlue: palette.brand[700],
    gray: palette.ink[200],
  },
  secondary: {
    white: semantic.surface,
  },
  borderColors: {
    darkBlue: palette.brand[600],
  },
};
