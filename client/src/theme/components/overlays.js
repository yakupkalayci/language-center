import { modalAnatomy, menuAnatomy, drawerAnatomy, tableAnatomy } from "@chakra-ui/anatomy";
import { createMultiStyleConfigHelpers } from "@chakra-ui/react";

const modal = createMultiStyleConfigHelpers(modalAnatomy.keys);
export const modalTheme = modal.defineMultiStyleConfig({
  baseStyle: modal.definePartsStyle({
    overlay: { bg: "rgba(21, 20, 43, 0.45)", backdropFilter: "blur(4px)" },
    dialog: {
      borderRadius: "24px",
      mx: 4,
      boxShadow: "0 24px 64px -16px rgba(21, 20, 43, 0.35)",
    },
    header: { fontWeight: 800, fontSize: "20px", letterSpacing: "-0.01em", pt: 6 },
    closeButton: { top: 4, insetEnd: 4, borderRadius: "full" },
    footer: { pb: 6 },
  }),
});

const drawer = createMultiStyleConfigHelpers(drawerAnatomy.keys);
export const drawerTheme = drawer.defineMultiStyleConfig({
  baseStyle: drawer.definePartsStyle({
    overlay: { bg: "rgba(21, 20, 43, 0.45)", backdropFilter: "blur(4px)" },
  }),
});

const menu = createMultiStyleConfigHelpers(menuAnatomy.keys);
export const menuTheme = menu.defineMultiStyleConfig({
  baseStyle: menu.definePartsStyle({
    list: {
      borderRadius: "16px",
      border: "1px solid",
      borderColor: "ink.100",
      boxShadow: "0 16px 40px -12px rgba(21, 20, 43, 0.25)",
      p: 2,
    },
    item: {
      borderRadius: "10px",
      fontWeight: 500,
      px: 3,
      py: 2,
      _hover: { bg: "ink.50" },
      _focus: { bg: "ink.50" },
    },
  }),
});

const table = createMultiStyleConfigHelpers(tableAnatomy.keys);
export const tableTheme = table.defineMultiStyleConfig({
  variants: {
    simple: table.definePartsStyle({
      th: {
        fontFamily: "body",
        textTransform: "none",
        letterSpacing: "normal",
        fontSize: "13px",
        fontWeight: 600,
        color: "ink.500",
        borderColor: "ink.100",
        bg: "ink.25",
        py: 3,
      },
      td: {
        borderColor: "ink.100",
        color: "ink.800",
        fontSize: "15px",
        py: 4,
      },
    }),
  },
});
