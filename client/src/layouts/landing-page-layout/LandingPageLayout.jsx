import { Box, Flex } from "@chakra-ui/react";
import Header from "./header/Header";
import Footer from "../footer/Footer";

function LandingPageLayout({ children }) {
  return (
    <Flex direction="column" minH="100vh" bg="white">
      <Header />
      <Box as="main" flex="1 0 auto">
        {children}
      </Box>
      <Footer />
    </Flex>
  );
}

export default LandingPageLayout;
