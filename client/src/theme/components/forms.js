import { inputAnatomy, selectAnatomy } from "@chakra-ui/anatomy";
import { createMultiStyleConfigHelpers, defineStyleConfig } from "@chakra-ui/react";

const fieldStyle = {
  h: "48px",
  bg: "white",
  borderRadius: "12px",
  border: "1px solid",
  borderColor: "ink.200",
  color: "ink.900",
  fontSize: "15px",
  _placeholder: { color: "ink.400" },
  _hover: { borderColor: "ink.300" },
  _focusVisible: {
    borderColor: "brand.500",
    boxShadow: "0 0 0 3px var(--chakra-colors-brand-100)",
  },
  _invalid: {
    borderColor: "danger.500",
    boxShadow: "none",
  },
};

const inputHelpers = createMultiStyleConfigHelpers(inputAnatomy.keys);
export const inputTheme = inputHelpers.defineMultiStyleConfig({
  variants: {
    outline: inputHelpers.definePartsStyle({ field: fieldStyle }),
  },
  defaultProps: { variant: "outline" },
});

const selectHelpers = createMultiStyleConfigHelpers(selectAnatomy.keys);
export const selectTheme = selectHelpers.defineMultiStyleConfig({
  variants: {
    outline: selectHelpers.definePartsStyle({ field: fieldStyle }),
  },
  defaultProps: { variant: "outline" },
});

export const textareaTheme = defineStyleConfig({
  variants: {
    outline: { ...fieldStyle, h: "auto", minH: "120px", py: 3 },
  },
  defaultProps: { variant: "outline" },
});

export const formLabelTheme = defineStyleConfig({
  baseStyle: {
    fontSize: "14px",
    fontWeight: 600,
    color: "ink.700",
    mb: 2,
  },
});
