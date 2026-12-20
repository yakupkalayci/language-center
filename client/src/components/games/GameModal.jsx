import { Modal, ModalBody, ModalCloseButton, ModalContent, ModalHeader, ModalOverlay, Text } from "@chakra-ui/react";

// Tüm oyunların ortak penceresi: mobilde tam ekran, masaüstünde ortada.
function GameModal({ isOpen, onClose, title, subtitle, children }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} size={{ base: "full", md: "xl" }} isCentered scrollBehavior="inside">
      <ModalOverlay />
      <ModalContent bg="ink.50" borderRadius={{ base: 0, md: "24px" }}>
        <ModalHeader pb={2}>
          {title}
          {subtitle && (
            <Text fontSize="14px" fontWeight={500} color="ink.500" mt={0.5}>
              {subtitle}
            </Text>
          )}
        </ModalHeader>
        <ModalCloseButton />
        <ModalBody pb={6}>{children}</ModalBody>
      </ModalContent>
    </Modal>
  );
}

export default GameModal;
