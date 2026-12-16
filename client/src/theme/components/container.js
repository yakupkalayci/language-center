import { defineStyleConfig } from "@chakra-ui/react";

export const containerTheme = defineStyleConfig({
  baseStyle: {
    maxW: "1200px",
    px: { base: 4, md: 6, lg: 8 },
    py: { base: 5, lg: 8 },
  },
});
