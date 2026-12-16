import { Box, Flex, Text } from "@chakra-ui/react";
import { NavLink } from "react-router-dom";
import Logo from "../../../components/brand/Logo";
import NavItem from "./NavItem";
import UserMenu from "./UserMenu";
import { NAV_ITEMS, ACCOUNT_ITEMS } from "./navItems";

export function NavSections({ onNavigate }) {
  return (
    <>
      <Flex direction="column" gap={1}>
        {NAV_ITEMS.map((item) => (
          <NavItem key={item.href} {...item} onClick={onNavigate} />
        ))}
      </Flex>
      <Text mt={6} mb={2} px={3} fontSize="12px" fontWeight={700} color="ink.400" letterSpacing="0.06em" textTransform="uppercase">
        Hesap
      </Text>
      <Flex direction="column" gap={1}>
        {ACCOUNT_ITEMS.map((item) => (
          <NavItem key={item.href} {...item} onClick={onNavigate} />
        ))}
      </Flex>
    </>
  );
}

function Sidebar() {
  return (
    <Flex
      as="aside"
      display={{ base: "none", lg: "flex" }}
      direction="column"
      position="fixed"
      insetY={0}
      left={0}
      w="264px"
      bg="white"
      borderRight="1px solid"
      borderColor="ink.100"
      px={4}
      py={5}
      zIndex={100}
    >
      <Box px={2} mb={8}>
        <NavLink to="/panel">
          <Logo size={34} />
        </NavLink>
      </Box>
      <Box flex={1} overflowY="auto">
        <NavSections />
      </Box>
      <Box borderTop="1px solid" borderColor="ink.100" pt={3}>
        <UserMenu />
      </Box>
    </Flex>
  );
}

export default Sidebar;
