import { Box, Button, Flex, SimpleGrid, Text } from "@chakra-ui/react";

function scoreMessage(ratio) {
  if (ratio === 1) return "Kusursuz! 🎉";
  if (ratio >= 0.8) return "Harika gidiyorsun!";
  if (ratio >= 0.5) return "Fena değil, biraz daha tekrar.";
  return "Bu kelimeleri tekrar etme zamanı.";
}

// Oyun sonu: skor, ek istatistikler ve yanlış yapılan kelimeler.
function GameResult({ correct, total, stats = [], mistakes = [], onRestart, onClose }) {
  const ratio = total ? correct / total : 0;

  return (
    <Flex direction="column" gap={5}>
      <Box textAlign="center" bg="white" borderRadius="20px" border="1px solid" borderColor="ink.100" py={6} px={4}>
        <Text fontSize="44px" fontWeight={800} lineHeight={1} color="brand.600">
          {correct}
          <Text as="span" fontSize="22px" color="ink.400">
            {" "}
            / {total}
          </Text>
        </Text>
        <Text mt={2} fontWeight={700}>
          {scoreMessage(ratio)}
        </Text>
      </Box>

      {stats.length > 0 && (
        <SimpleGrid columns={stats.length} spacing={2}>
          {stats.map((stat) => (
            <Box key={stat.label} bg="white" borderRadius="14px" border="1px solid" borderColor="ink.100" px={3} py={2.5} textAlign="center">
              <Text fontSize="20px" fontWeight={800}>
                {stat.value}
              </Text>
              <Text fontSize="12px" color="ink.500" fontWeight={600}>
                {stat.label}
              </Text>
            </Box>
          ))}
        </SimpleGrid>
      )}

      {mistakes.length > 0 && (
        <Box>
          <Text fontWeight={700} mb={2}>
            Tekrar etmen gerekenler
          </Text>
          <Flex direction="column" bg="white" borderRadius="16px" border="1px solid" borderColor="ink.100" px={4}>
            {mistakes.map((item, index) => (
              <Flex
                key={`${item.id}-${index}`}
                justify="space-between"
                gap={3}
                py={2.5}
                borderTop={index === 0 ? "none" : "1px solid"}
                borderColor="ink.100"
              >
                <Text fontWeight={700}>{item.word}</Text>
                <Text color="ink.600" textAlign="right" noOfLines={2}>
                  {item.description}
                </Text>
              </Flex>
            ))}
          </Flex>
        </Box>
      )}

      <Flex gap={2} direction={{ base: "column", sm: "row" }}>
        <Button variant="primary" flex={1} onClick={onRestart}>
          Tekrar oyna
        </Button>
        <Button variant="outline" flex={1} onClick={onClose}>
          Kapat
        </Button>
      </Flex>
    </Flex>
  );
}

export default GameResult;
