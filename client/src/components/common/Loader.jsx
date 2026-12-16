import { Spinner, Flex } from "@chakra-ui/react";

function Loader({ fullPage = false }) {
  return (
    <Flex justify="center" align="center" minH={fullPage ? "60vh" : "auto"} py={fullPage ? 0 : 4}>
      <Spinner thickness="3px" speed="0.7s" emptyColor="brand.100" color="brand.600" size="md" />
    </Flex>
  );
}

export default Loader;
