import { Box, Button, Flex, Heading, SimpleGrid, Text } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";

function Stat({ label, value }) {
  return (
    <Box bg="whiteAlpha.200" borderRadius="14px" px={3} py={2.5}>
      <Text fontSize="20px" fontWeight={800} lineHeight={1.1}>
        {value}
      </Text>
      <Text fontSize="12px" color="brand.100" fontWeight={600}>
        {label}
      </Text>
    </Box>
  );
}

function MyRankCard({ me, totalParticipants, periodLabel }) {
  const navigate = useNavigate();
  const hasRank = me?.rank != null;

  return (
    <Box
      position="relative"
      overflow="hidden"
      borderRadius="24px"
      bgGradient="linear(135deg, brand.700 0%, brand.500 70%, accent.400 140%)"
      color="white"
      p={{ base: 5, md: 7 }}
    >
      <Box position="absolute" right="-40px" top="-40px" w="160px" h="160px" borderRadius="full" bg="whiteAlpha.100" />
      <Flex position="relative" direction={{ base: "column", md: "row" }} gap={{ base: 5, md: 8 }} align={{ md: "center" }}>
        <Box flex={1}>
          <Text fontSize="13px" fontWeight={700} letterSpacing="0.06em" textTransform="uppercase" color="brand.100">
            Senin sıran · {periodLabel}
          </Text>
          {hasRank ? (
            <>
              <Heading as="p" color="white" fontSize={{ base: "40px", md: "48px" }} lineHeight={1.05} mt={1}>
                {me.rank}.
                <Text as="span" fontSize={{ base: "18px", md: "20px" }} fontWeight={700} color="brand.100" ml={2}>
                  / {totalParticipants} kişi
                </Text>
              </Heading>
              <Text mt={1} color="brand.100">
                {me.score} puan
              </Text>
            </>
          ) : (
            <>
              <Heading as="p" color="white" fontSize={{ base: "22px", md: "26px" }} mt={2}>
                Henüz sıralamada değilsin
              </Heading>
              <Text mt={1} color="brand.100" maxW="420px">
                Bir kelime ekle ya da günlük tekrarını yap, sıralamaya hemen gir.
              </Text>
              <Button variant="light" mt={4} onClick={() => navigate("/gunun-kelimeleri")}>
                Kelime ekle
              </Button>
            </>
          )}
        </Box>
        {hasRank && (
          <SimpleGrid columns={3} spacing={2} minW={{ md: "320px" }}>
            <Stat label="aktif gün" value={me.activeDays} />
            <Stat label="yeni kelime" value={me.wordsAdded} />
            <Stat label="tekrar" value={me.wordsReviewed} />
          </SimpleGrid>
        )}
      </Flex>
      {me && !me.isVisible && (
        <Text position="relative" mt={4} fontSize="13px" color="brand.100">
          Sıralamada gizlisin; diğer kullanıcılar seni listede görmüyor. Bunu Ayarlar&apos;dan değiştirebilirsin.
        </Text>
      )}
    </Box>
  );
}

export default MyRankCard;
