import { Box, Button, Heading, Text } from "@chakra-ui/react";
import useStartCta from "../../hooks/useStartCta";

function CtaBand() {
  const { isLoggedIn, goToStart } = useStartCta();

  return (
    <Box maxW="1200px" mx="auto" px={{ base: 4, md: 6, lg: 8 }} py={{ base: 12, md: 20 }}>
      <Box
        position="relative"
        overflow="hidden"
        borderRadius={{ base: "24px", md: "32px" }}
        bgGradient="linear(135deg, brand.700 0%, brand.500 60%, accent.400 130%)"
        color="white"
        textAlign="center"
        px={{ base: 6, md: 12 }}
        py={{ base: 12, md: 16 }}
      >
        <Heading as="h2" color="white" fontSize={{ base: "28px", md: "40px" }} lineHeight={1.15}>
          İlk 5 kelimeni bugün ekle.
        </Heading>
        <Text mt={3} fontSize={{ base: "16px", md: "18px" }} color="brand.100" maxW="520px" mx="auto">
          Hesap oluşturmak ücretsiz ve bir dakikadan kısa sürer.
        </Text>
        <Button variant="light" size="lg" mt={8} onClick={goToStart}>
          {isLoggedIn ? "Panele git" : "Hemen başla"}
        </Button>
      </Box>
    </Box>
  );
}

export default CtaBand;
