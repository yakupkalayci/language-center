import { extendTheme } from "@chakra-ui/react";
import { colors } from "./colors";
import { shadows as tokenShadows, typography } from "./tokens";
import { containerTheme } from "./components/container";
import { buttonTheme } from "./components/button";
import { headingTheme } from "./components/heading";
import { inputTheme, selectTheme, textareaTheme, formLabelTheme } from "./components/forms";
import { modalTheme, drawerTheme, menuTheme, tableTheme } from "./components/overlays";

const fontStack = `'${typography.fontFamily}', system-ui, -apple-system, 'Segoe UI', sans-serif`;

const theme = extendTheme({
  breakpoints: {
    base: "0px",
    sm: "576px",
    md: "768px",
    lg: "992px",
    xl: "1200px",
    "2xl": "1440px",
  },
  fonts: {
    heading: fontStack,
    body: fontStack,
  },
  colors,
  shadows: {
    card: tokenShadows.sm,
    raised: tokenShadows.md,
    float: tokenShadows.lg,
  },
  radii: {
    card: "20px",
  },
  layerStyles: {
    card: {
      bg: "white",
      borderRadius: "20px",
      border: "1px solid",
      borderColor: "ink.100",
      boxShadow: tokenShadows.sm,
    },
    cardInteractive: {
      bg: "white",
      borderRadius: "20px",
      border: "1px solid",
      borderColor: "ink.100",
      boxShadow: tokenShadows.sm,
      transition: "all 0.2s ease",
      _hover: {
        borderColor: "brand.200",
        boxShadow: tokenShadows.md,
        transform: "translateY(-2px)",
      },
    },
    iconChip: {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      w: "44px",
      h: "44px",
      borderRadius: "14px",
      bg: "brand.50",
      color: "brand.600",
      flexShrink: 0,
    },
  },
  textStyles: {
    eyebrow: {
      fontSize: "13px",
      fontWeight: 700,
      letterSpacing: "0.08em",
      textTransform: "uppercase",
      color: "brand.600",
    },
    muted: {
      color: "ink.500",
    },
  },
  components: {
    Container: containerTheme,
    Button: buttonTheme,
    Heading: headingTheme,
    Input: inputTheme,
    NumberInput: inputTheme,
    Select: selectTheme,
    Textarea: textareaTheme,
    FormLabel: formLabelTheme,
    Modal: modalTheme,
    Drawer: drawerTheme,
    Menu: menuTheme,
    Table: tableTheme,
  },
  styles: {
    global: {
      html: {
        scrollBehavior: "smooth",
        WebkitFontSmoothing: "antialiased",
      },
      body: {
        bg: "ink.50",
        color: "ink.900",
        fontSize: "16px",
        lineHeight: 1.5,
      },
      "a:focus-visible": {
        outline: "2px solid var(--chakra-colors-brand-400)",
        outlineOffset: "2px",
        borderRadius: "6px",
      },
    },
  },
});

export default theme;
