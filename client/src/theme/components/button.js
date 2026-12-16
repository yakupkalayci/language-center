import { defineStyle, defineStyleConfig } from "@chakra-ui/react";

const solid = (bg, hover, active) =>
  defineStyle({
    bg,
    color: "white",
    _hover: { bg: hover, _disabled: { bg } },
    _active: { bg: active },
  });

const primary = solid("brand.600", "brand.700", "brand.800");
const accent = solid("accent.500", "accent.600", "accent.700");
const danger = solid("danger.500", "danger.600", "danger.600");

// Eski "secondary" çağrıları için: ikincil eylem = yumuşak marka rengi.
const secondary = defineStyle({
  bg: "brand.50",
  color: "brand.700",
  _hover: { bg: "brand.100" },
  _active: { bg: "brand.200" },
});

const soft = secondary;

const outline = defineStyle({
  bg: "white",
  color: "ink.900",
  border: "1px solid",
  borderColor: "ink.200",
  _hover: { bg: "ink.50", borderColor: "ink.300" },
});

const ghost = defineStyle({
  bg: "transparent",
  color: "ink.700",
  _hover: { bg: "ink.100" },
  _active: { bg: "ink.200" },
});

const light = defineStyle({
  bg: "white",
  color: "brand.700",
  _hover: { bg: "brand.50" },
});

export const buttonTheme = defineStyleConfig({
  baseStyle: {
    borderRadius: "full",
    fontWeight: 700,
    letterSpacing: "-0.01em",
    transition: "all 0.15s ease",
    _focusVisible: { boxShadow: "0 0 0 3px var(--chakra-colors-brand-200)" },
  },
  sizes: {
    sm: { h: "36px", px: 4, fontSize: "sm" },
    md: { h: "44px", px: 5, fontSize: "15px" },
    lg: { h: "52px", px: 7, fontSize: "md" },
  },
  variants: {
    primary,
    primaryAlert: primary,
    accent,
    secondary,
    soft,
    outline,
    ghost,
    light,
    danger,
  },
  defaultProps: { variant: "outline", size: "md" },
});
