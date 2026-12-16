import { Modal, ModalOverlay, ModalContent, ModalBody, ModalCloseButton, Box, Button, Flex, Heading, Text } from "@chakra-ui/react";
import useModalStore from "../../../store/modal/modalStore";

function InfoModal() {
  const { isOpen, close, title, message, status, actions } = useModalStore();
  const isSuccess = status === "success";

  return (
    <Modal onClose={close} isOpen={isOpen} isCentered size="sm">
      <ModalOverlay />
      <ModalContent>
        <ModalCloseButton />
        <ModalBody textAlign="center" pt={8} pb={6} px={6}>
          <Flex
            mx="auto"
            w="56px"
            h="56px"
            borderRadius="full"
            align="center"
            justify="center"
            bg={isSuccess ? "success.50" : "brand.50"}
            color={isSuccess ? "success.500" : "brand.600"}
          >
            <Box as="i" className={isSuccess ? "icon-success" : "icon-info"} fontSize="26px" />
          </Flex>
          <Heading as="h2" fontSize="20px" mt={4}>
            {title}
          </Heading>
          {message && (
            <Text mt={2} color="ink.500">
              {message}
            </Text>
          )}
          {actions?.length > 0 && (
            <Flex direction="column" gap={2} mt={6}>
              {actions.map(({ onClick, label, variant }, index) => (
                <Button key={index} onClick={onClick} w="100%" size="lg" variant={variant || "outline"}>
                  {label}
                </Button>
              ))}
            </Flex>
          )}
        </ModalBody>
      </ModalContent>
    </Modal>
  );
}

export default InfoModal;
