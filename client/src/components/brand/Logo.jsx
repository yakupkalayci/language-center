import { Box, Flex, Text } from "@chakra-ui/react";

export function LogoMark({ size = 36, ...rest }) {
  return (
    <Box as="svg" viewBox="0 0 64 64" w={`${size}px`} h={`${size}px`} flexShrink={0} aria-hidden="true" {...rest}>
      <path d="M8 4 L32 -4 L56 4 L32 12 Z" transform="translate(0 6)" fill="#4636B8" />
      <path d="M50 10 V20" stroke="#4636B8" strokeWidth="2.5" strokeLinecap="round" />
      <path
        d="M14 16 H50 A8 8 0 0 1 58 24 V42 A8 8 0 0 1 50 50 H26 L14 60 V50 A8 8 0 0 1 6 42 V24 A8 8 0 0 1 14 16 Z"
        fill="#5845DE"
      />
      <rect x="11" y="21" width="42" height="24" rx="6" fill="#D0CCFF" />
      <path
        d="M24 28 L19 33 L24 38 M40 28 L45 33 L40 38 M34.5 27 L29.5 39"
        stroke="#3A2E92"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </Box>
  );
}

function Logo({ size = 36, inverted = false, hideText = false }) {
  return (
    <Flex align="center" gap={2.5}>
      <LogoMark size={size} />
      {!hideText && (
        <Text
          as="span"
          fontWeight={800}
          fontSize={size > 40 ? "20px" : "17px"}
          letterSpacing="-0.02em"
          lineHeight={1.1}
          color={inverted ? "white" : "ink.900"}
          whiteSpace="nowrap"
        >
          My Language
          <Text as="span" color={inverted ? "brand.200" : "brand.600"}> Center</Text>
        </Text>
      )}
    </Flex>
  );
}

export default Logo;
