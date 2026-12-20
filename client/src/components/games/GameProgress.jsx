import { Box, Flex, Progress, Text } from "@chakra-ui/react";

function GameProgress({ current, total, right }) {
  return (
    <Box mb={5}>
      <Flex justify="space-between" fontSize="13px" fontWeight={700} color="ink.500" mb={1.5}>
        <Text>
          {Math.min(current + 1, total)} / {total}
        </Text>
        {right}
      </Flex>
      <Progress value={(current / total) * 100} size="sm" borderRadius="full" colorScheme="brand" bg="ink.100" />
    </Box>
  );
}

export default GameProgress;
