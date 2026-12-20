import { Box, Button, Flex, Text } from "@chakra-ui/react";

const COUNT_OPTIONS = [5, 10, 15, 20];

// Oyun başlamadan önceki ekran: açıklama, kelime sayısı ve ek seçenekler.
function GameSetup({ description, count, onCountChange, showCount = true, children, error, isLoading, onStart, startDisabled, startLabel = "Başla" }) {
  return (
    <Flex direction="column" gap={5}>
      {description && <Text color="ink.600">{description}</Text>}

      {showCount && (
        <Box>
          <Text fontWeight={700} mb={2}>
            Kaç kelimeyle oynamak istersin?
          </Text>
          <Flex gap={2} wrap="wrap">
            {COUNT_OPTIONS.map((option) => (
              <Button
                key={option}
                size="sm"
                minW="56px"
                variant={count === option ? "primary" : "outline"}
                aria-pressed={count === option}
                onClick={() => onCountChange(option)}
              >
                {option}
              </Button>
            ))}
          </Flex>
          <Text fontSize="13px" color="ink.500" mt={2}>
            Kelimeler tüm listenden rastgele seçilir.
          </Text>
        </Box>
      )}

      {children}

      {error && (
        <Text color="danger.600" bg="danger.50" borderRadius="12px" px={3} py={2} fontSize="14px" fontWeight={600}>
          {error}
        </Text>
      )}

      <Button variant="primary" size="lg" onClick={onStart} isLoading={isLoading} isDisabled={startDisabled}>
        {startLabel}
      </Button>
    </Flex>
  );
}

export default GameSetup;
