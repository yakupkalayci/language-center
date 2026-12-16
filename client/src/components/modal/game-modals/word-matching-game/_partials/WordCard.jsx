import { Box } from "@chakra-ui/react";

function WordCard({
  id,
  desc,
  text,
  handleCardClick,
  activeCard,
  completedCards,
  type,
}) {
  const isActive = activeCard?.id === id;
  const isCompleted = completedCards?.includes(id);
  return (
    <Box
      as="button"
      w="100%"
      border="2px solid"
      borderColor={isActive ? "brand.500" : isCompleted ? "success.500" : "ink.200"}
      textAlign="center"
      padding={{ base: "10px 8px", md: "12px 16px" }}
      cursor={isCompleted ? "default" : "pointer"}
      borderRadius="14px"
      bgColor={isCompleted ? "success.50" : isActive ? "brand.50" : "white"}
      color={isCompleted ? "success.600" : "ink.900"}
      boxShadow={isActive ? "raised" : "card"}
      transform={isActive ? "translateY(-3px)" : "unset"}
      transition="all 0.2s ease"
      fontWeight="700"
      wordBreak="break-word"
      onClick={() =>
        type === "word" ? handleCardClick(id, desc) : handleCardClick(id, text)
      }
    >
      {text}
    </Box>
  );
}
export default WordCard;
