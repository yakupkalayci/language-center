import { Box, Flex, Text } from "@chakra-ui/react";
import { HashLink } from "react-router-hash-link";
import Logo from "../../components/brand/Logo";
import { SOCIAL_LINKS } from "../../common/constants/social";

const links = [
  { href: "/#ozellikler", label: "Özellikler" },
  { href: "/#nasil-calisir", label: "Nasıl çalışır?" },
  { href: "/#iletisim", label: "İletişim" },
];

function Footer() {
  return (
    <Box as="footer" borderTop="1px solid" borderColor="ink.100" bg="white">
      <Flex
        maxW="1200px"
        mx="auto"
        px={{ base: 4, md: 6, lg: 8 }}
        py={{ base: 8, md: 10 }}
        direction={{ base: "column", md: "row" }}
        gap={6}
        justify="space-between"
        align={{ base: "flex-start", md: "center" }}
      >
        <Box maxW="360px">
          <Logo size={30} />
          <Text mt={3} fontSize="14px" color="ink.500">
            İngilizce kelime defterin. Kaydet, tekrar et, unutma.
          </Text>
        </Box>
        <Flex gap={{ base: 4, md: 6 }} wrap="wrap" align="center">
          {links.map((link) => (
            <HashLink key={link.href} smooth to={link.href}>
              <Text fontSize="14px" fontWeight={600} color="ink.600" _hover={{ color: "brand.600" }}>
                {link.label}
              </Text>
            </HashLink>
          ))}
          {SOCIAL_LINKS.instagram && (
            <Text
              as="a"
              href={SOCIAL_LINKS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              fontSize="14px"
              fontWeight={600}
              color="ink.600"
              _hover={{ color: "brand.600" }}
            >
              Instagram
            </Text>
          )}
        </Flex>
      </Flex>
      <Box borderTop="1px solid" borderColor="ink.100">
        <Text maxW="1200px" mx="auto" px={{ base: 4, md: 6, lg: 8 }} py={4} fontSize="13px" color="ink.400">
          © {new Date().getFullYear()} My Language Center
        </Text>
      </Box>
    </Box>
  );
}

export default Footer;
