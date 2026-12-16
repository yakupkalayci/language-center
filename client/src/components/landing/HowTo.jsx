import { Box, Flex, Heading, SimpleGrid, Text } from "@chakra-ui/react";
import SectionHeading from "./SectionHeading";

const steps = [
  {
    title: "Kaydet",
    desc: "Yeni bir kelimeyle karşılaştığında anlamı ve örnek cümlesiyle listene ekle.",
  },
  {
    title: "Tekrar et",
    desc: "Her gün uygulamayı açtığında o günün kelimeleri karşına gelir.",
  },
  {
    title: "Pekiştir",
    desc: "Telaffuzu dinle, eşleştirme oyunu oyna, öğrendiklerini grafikte takip et.",
  },
];

function HowTo() {
  return (
    <Box id="nasil-calisir" scrollMarginTop="80px" bg="ink.50">
      <Box maxW="1200px" mx="auto" px={{ base: 4, md: 6, lg: 8 }} py={{ base: 16, md: 24 }}>
        <SectionHeading eyebrow="Nasıl çalışır?" title="Günde 5 dakika, 3 adım" />
        <SimpleGrid columns={{ base: 1, md: 3 }} spacing={{ base: 4, md: 6 }} mt={{ base: 10, md: 14 }}>
          {steps.map((step, i) => (
            <Flex key={step.title} layerStyle="card" p={6} direction="column" gap={4}>
              <Flex
                w="40px"
                h="40px"
                borderRadius="full"
                bg="brand.600"
                color="white"
                fontWeight={800}
                align="center"
                justify="center"
              >
                {i + 1}
              </Flex>
              <Box>
                <Heading as="h3" fontSize="20px">
                  {step.title}
                </Heading>
                <Text mt={2} color="ink.500">
                  {step.desc}
                </Text>
              </Box>
            </Flex>
          ))}
        </SimpleGrid>
      </Box>
    </Box>
  );
}

export default HowTo;
