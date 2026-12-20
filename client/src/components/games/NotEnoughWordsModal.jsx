import { Box, Button, Flex, Modal, ModalBody, ModalCloseButton, ModalContent, ModalOverlay, Progress, Text } from "@chakra-ui/react";

// Yeterli kelimesi olmayan kullanıcıyı kelime eklemeye ya da hazır pakete yönlendirir.
function NotEnoughWordsModal({ game, totalWords, isOpen, onClose, onAddWord, onBrowsePacks }) {
  if (!game) return null;
  const have = totalWords ?? 0;
  const missing = Math.max(game.minWords - have, 0);

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered size={{ base: "sm", md: "md" }}>
      <ModalOverlay />
      <ModalContent borderRadius="24px" mx={4}>
        <ModalCloseButton />
        <ModalBody pt={8} pb={6} px={{ base: 5, md: 7 }}>
          <Flex direction="column" align="center" textAlign="center" gap={3}>
            <Flex align="center" justify="center" w="64px" h="64px" borderRadius="18px" bg="brand.50" fontSize="32px" aria-hidden="true">
              {game.icon}
            </Flex>
            <Text fontSize="20px" fontWeight={800}>
              {missing === 1 ? "Bir kelime daha ekle" : `${missing} kelime daha ekle`}
            </Text>
            <Text color="ink.600">
              {game.name} için listende en az {game.minWords} kelime olmalı. Şu an {have} kelimen var.
            </Text>
            <Box w="100%" mt={1}>
              <Progress
                value={(have / game.minWords) * 100}
                size="sm"
                borderRadius="full"
                colorScheme="brand"
                bg="ink.100"
                aria-label={`${have} / ${game.minWords} kelime`}
              />
              <Text fontSize="12px" color="ink.500" fontWeight={700} mt={1.5}>
                {have} / {game.minWords} kelime
              </Text>
            </Box>
          </Flex>

          <Flex direction="column" gap={2} mt={6}>
            <Button variant="primary" size="lg" onClick={onAddWord} leftIcon={<Box as="i" className="icon-plus" fontSize="12px" />}>
              Kelime ekle
            </Button>
            <Button variant="outline" size="lg" onClick={onBrowsePacks} leftIcon={<Box as="i" className="icon-library-books" fontSize="16px" />}>
              Hazır paketten ekle
            </Button>
            <Text fontSize="13px" color="ink.500" textAlign="center" mt={1}>
              Hazır paketlerle tek dokunuşta onlarca kelime ekleyebilirsin.
            </Text>
          </Flex>
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}

export default NotEnoughWordsModal;
