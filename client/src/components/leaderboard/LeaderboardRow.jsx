import { Avatar, Box, Flex, Text } from "@chakra-ui/react";

const MEDALS = { 1: "🥇", 2: "🥈", 3: "🥉" };

function LeaderboardRow({ entry }) {
  const { rank, name, isMe, score, activeDays, wordsAdded, wordsReviewed } = entry;

  return (
    <Flex
      align="center"
      gap={{ base: 3, md: 4 }}
      px={{ base: 3, md: 4 }}
      py={3}
      borderRadius="14px"
      bg={isMe ? "brand.50" : "transparent"}
      border="1px solid"
      borderColor={isMe ? "brand.200" : "transparent"}
    >
      <Flex w="32px" justify="center" flexShrink={0}>
        {MEDALS[rank] ? (
          <Text fontSize="22px" lineHeight={1} aria-label={`${rank}. sıra`}>
            {MEDALS[rank]}
          </Text>
        ) : (
          <Text fontWeight={800} color="ink.500" fontSize="15px">
            {rank}
          </Text>
        )}
      </Flex>
      <Avatar size="sm" name={name} bg={isMe ? "brand.600" : "brand.100"} color={isMe ? "white" : "brand.700"} flexShrink={0} />
      <Box flex={1} minW={0}>
        <Flex align="center" gap={2}>
          <Text fontWeight={700} noOfLines={1}>
            {name}
          </Text>
          {isMe && (
            <Text as="span" fontSize="11px" fontWeight={800} color="white" bg="brand.600" px={2} py={0.5} borderRadius="full">
              Sen
            </Text>
          )}
        </Flex>
        <Text fontSize="13px" color="ink.500" noOfLines={1}>
          {activeDays} gün · {wordsAdded} kelime · {wordsReviewed} tekrar
        </Text>
      </Box>
      <Box textAlign="right" flexShrink={0}>
        <Text fontWeight={800} fontSize="17px" lineHeight={1.1}>
          {score}
        </Text>
        <Text fontSize="11px" color="ink.500" fontWeight={600}>
          puan
        </Text>
      </Box>
    </Flex>
  );
}

export default LeaderboardRow;
