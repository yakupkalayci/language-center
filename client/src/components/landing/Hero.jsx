import { Box, Button, Flex, Heading, Text, SimpleGrid } from "@chakra-ui/react";
import { HashLink } from "react-router-hash-link";
import PhoneMockup from "./PhoneMockup";
import useStartCta from "../../hooks/useStartCta";

function Hero() {
  const { isLoggedIn, goToStart } = useStartCta();

  return (
    <Box position="relative" overflow="hidden">
      <Box
        position="absolute"
        inset={0}
        bgGradient="linear(to-b, brand.50 0%, white 80%)"
        zIndex={0}
      />
      <SimpleGrid
        position="relative"
        zIndex={1}
        maxW="1200px"
        mx="auto"
        px={{ base: 4, md: 6, lg: 8 }}
        pt={{ base: 8, md: 16 }}
        pb={{ base: 16, md: 24 }}
        columns={{ base: 1, lg: 2 }}
        spacing={{ base: 14, lg: 10 }}
        alignItems="center"
      >
        <Box textAlign={{ base: "center", lg: "left" }}>
          <Flex
            display="inline-flex"
            align="center"
            gap={2}
            bg="white"
            border="1px solid"
            borderColor="brand.100"
            px={3}
            py={1.5}
            borderRadius="full"
            fontSize="13px"
            fontWeight={700}
            color="brand.700"
          >
            <Box w="6px" h="6px" borderRadius="full" bg="accent.500" />
            Tamamen ücretsiz
          </Flex>

          <Heading
            as="h1"
            mt={5}
            fontSize={{ base: "40px", md: "56px", xl: "64px" }}
            lineHeight={1.05}
            letterSpacing="-0.035em"
          >
            İngilizce kelimeleri{" "}
            <Text as="span" color="brand.600">
              unutmadan
            </Text>{" "}
            öğren.
          </Heading>

          <Text
            mt={5}
            fontSize={{ base: "17px", md: "19px" }}
            color="ink.600"
            maxW={{ base: "520px", lg: "500px" }}
            mx={{ base: "auto", lg: 0 }}
          >
            Dizide, kitapta ya da işte karşılaştığın kelimeleri kaydet. Her gün birkaç
            tanesini tekrar et, sesli dinle, oyunlarla pekiştir.
          </Text>

          <Flex
            mt={8}
            gap={3}
            direction={{ base: "column", sm: "row" }}
            justify={{ base: "center", lg: "flex-start" }}
          >
            <Button variant="primary" size="lg" onClick={goToStart}>
              {isLoggedIn ? "Panele git" : "Ücretsiz başla"}
            </Button>
            <Button as={HashLink} smooth to="/#nasil-calisir" variant="outline" size="lg">
              Nasıl çalışır?
            </Button>
          </Flex>

          <Text mt={4} fontSize="13px" color="ink.500">
            Kredi kartı gerekmez · Türkçe arayüz
          </Text>
        </Box>

        <PhoneMockup />
      </SimpleGrid>
    </Box>
  );
}

export default Hero;
