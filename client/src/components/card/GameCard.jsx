import { Box, Flex, Text, Image } from "@chakra-ui/react";

// Oyunlar sayfasındaki kart. image yerine emoji/ikon ile de kullanılabilir.
function GameCard({ gameInfo }) {
  const { name, image, icon, description, meta, onClick, isLoading } = gameInfo;

  return (
    <Box
      as="button"
      w="100%"
      h="100%"
      textAlign="left"
      layerStyle="cardInteractive"
      p={{ base: 4, md: 5 }}
      onClick={onClick}
      aria-busy={isLoading}
      opacity={isLoading ? 0.7 : 1}
    >
      <Flex direction={{ base: "row", md: "column" }} align={{ base: "center", md: "flex-start" }} gap={4}>
        {image ? (
          <Image src={image} alt="" h={{ base: "56px", md: "72px" }} />
        ) : (
          <Flex
            align="center"
            justify="center"
            flexShrink={0}
            w={{ base: "56px", md: "64px" }}
            h={{ base: "56px", md: "64px" }}
            borderRadius="18px"
            bg="brand.50"
            fontSize={{ base: "28px", md: "32px" }}
            aria-hidden="true"
          >
            {icon}
          </Flex>
        )}
        <Box minW={0}>
          <Text fontWeight={800} fontSize="17px">
            {name}
          </Text>
          {description && (
            <Text color="ink.500" fontSize="14px" mt={1}>
              {description}
            </Text>
          )}
          {meta && (
            <Text color="ink.400" fontSize="12px" fontWeight={700} mt={2}>
              {meta}
            </Text>
          )}
        </Box>
      </Flex>
    </Box>
  );
}

export default GameCard;
