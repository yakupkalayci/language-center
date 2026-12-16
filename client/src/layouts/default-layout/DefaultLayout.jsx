import { Box } from "@chakra-ui/react";
import Sidebar from "./nav/Sidebar";
import { MobileTopBar, MobileTabBar } from "./nav/MobileNav";

function DefaultLayout({ children }) {
  return (
    <Box minH="100vh" bg="ink.50">
      <Sidebar />
      <MobileTopBar />
      <Box
        as="main"
        ml={{ base: 0, lg: "264px" }}
        pb={{ base: "calc(80px + env(safe-area-inset-bottom))", lg: 0 }}
      >
        {children}
      </Box>
      <MobileTabBar />
    </Box>
  );
}

export default DefaultLayout;
