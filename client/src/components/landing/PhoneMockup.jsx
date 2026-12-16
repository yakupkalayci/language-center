import { Box, Flex, Text } from "@chakra-ui/react";
import { keyframes } from "@emotion/react";

const float = keyframes`
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
`;

function FloatingChip({ children, delay = "0s", ...rest }) {
  return (
    <Flex
      position="absolute"
      display={{ base: "none", md: "flex" }}
      align="center"
      gap={2}
      bg="white"
      px={3.5}
      py={2.5}
      borderRadius="16px"
      boxShadow="float"
      fontSize="13px"
      fontWeight={700}
      color="ink.800"
      whiteSpace="nowrap"
      animation={`${float} 5s ease-in-out ${delay} infinite`}
      sx={{ "@media (prefers-reduced-motion: reduce)": { animation: "none" } }}
      {...rest}
    >
      {children}
    </Flex>
  );
}

// Uygulamanın günlük tekrar ekranının kodla çizilmiş önizlemesi.
// Mobil uygulama tasarımının da referans ekranı.
function PhoneMockup() {
  return (
    <Box position="relative" w={{ base: "260px", md: "300px" }} mx="auto">
      <Box
        position="absolute"
        inset="-12% -30%"
        bgGradient="radial(circle at 50% 50%, brand.200 0%, rgba(255,255,255,0) 65%)"
        filter="blur(10px)"
        zIndex={0}
      />
      <Box
        position="relative"
        zIndex={1}
        bg="ink.900"
        borderRadius="44px"
        p="10px"
        boxShadow="0 40px 80px -24px rgba(39, 32, 99, 0.45)"
      >
        <Box bg="ink.50" borderRadius="34px" overflow="hidden" aspectRatio="9 / 19">
          {/* status bar */}
          <Flex justify="space-between" px={6} pt={3} fontSize="11px" fontWeight={700} color="ink.800">
            <Text>9:41</Text>
            <Box w="70px" h="20px" bg="ink.900" borderRadius="full" mt="-2px" />
            <Text>100%</Text>
          </Flex>

          <Box px={4} pt={4}>
            <Text fontSize="12px" color="ink.500" fontWeight={600}>
              Bugünün tekrarı
            </Text>
            <Flex justify="space-between" align="center" mt={0.5}>
              <Text fontSize="18px" fontWeight={800} letterSpacing="-0.02em">
                3 / 5 kelime
              </Text>
              <Box layerStyle="iconChip" w="32px" h="32px" borderRadius="10px">
                <Box as="i" className="icon-calendar-day" fontSize="16px" />
              </Box>
            </Flex>
            <Box h="6px" bg="ink.200" borderRadius="full" mt={3} overflow="hidden">
              <Box w="60%" h="100%" bg="brand.500" borderRadius="full" />
            </Box>

            {/* flashcard */}
            <Box mt={5} bg="white" borderRadius="24px" p={5} boxShadow="raised" textAlign="center">
              <Text
                display="inline-block"
                fontSize="10px"
                fontWeight={800}
                letterSpacing="0.08em"
                color="brand.700"
                bg="brand.50"
                px={2.5}
                py={1}
                borderRadius="full"
              >
                FİİL
              </Text>
              <Text mt={3} fontSize="30px" fontWeight={800} letterSpacing="-0.03em" color="ink.900">
                debate
              </Text>
              <Text fontSize="15px" color="ink.500" fontWeight={600}>
                tartışmak
              </Text>
              <Flex
                mx="auto"
                mt={4}
                w="44px"
                h="44px"
                borderRadius="full"
                bg="brand.600"
                color="white"
                align="center"
                justify="center"
              >
                <Box as="i" className="icon-volume-up" fontSize="18px" />
              </Flex>
              <Text mt={4} fontSize="12px" color="ink.600" fontStyle="italic">
                “They debate the topic every week.”
              </Text>
            </Box>

            <Flex gap={2} mt={4}>
              <Flex flex={1} h="40px" borderRadius="full" bg="white" border="1px solid" borderColor="ink.200" align="center" justify="center" fontSize="13px" fontWeight={700}>
                Önceki
              </Flex>
              <Flex flex={1} h="40px" borderRadius="full" bg="brand.600" color="white" align="center" justify="center" fontSize="13px" fontWeight={700}>
                Öğrendim
              </Flex>
            </Flex>
          </Box>
        </Box>
      </Box>

      <FloatingChip top="44%" left="-38%" zIndex={2}>
        <Text as="span" fontSize="16px">🇺🇸</Text> Amerikan / İngiliz aksanı
      </FloatingChip>
      <FloatingChip bottom="6%" right="-30%" delay="1.2s" zIndex={2}>
        <Box w="8px" h="8px" borderRadius="full" bg="success.500" />
        Bu hafta +12 kelime
      </FloatingChip>
    </Box>
  );
}

export default PhoneMockup;
