import { defineStyle, defineStyleConfig } from "@chakra-ui/react";

const pageTitle = defineStyle({
  fontSize: { base: "24px", md: "30px" },
  lineHeight: 1.2,
  fontWeight: 800,
  letterSpacing: "-0.02em",
  color: "ink.900",
});

export const headingTheme = defineStyleConfig({
  baseStyle: {
    fontWeight: 800,
    letterSpacing: "-0.02em",
    color: "ink.900",
  },
  variants: { pageTitle },
});
