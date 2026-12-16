import { Box, Flex, Text, Drawer, DrawerBody, DrawerContent, DrawerOverlay, DrawerCloseButton, useDisclosure, Button } from "@chakra-ui/react";
import { NavLink } from "react-router-dom";
import Logo from "../../../components/brand/Logo";
import UserMenu from "./UserMenu";
import { NavSections } from "./Sidebar";
import { NAV_ITEMS } from "./navItems";
import useLogout from "./useLogout";
import AppIcon from "../../../components/common/AppIcon";

function TabButton({ href, icon, label }) {
  return (
    <NavLink to={href} end style={{ flex: 1 }}>
      {({ isActive }) => (
        <Flex direction="column" align="center" justify="center" gap={1} h="56px" color={isActive ? "brand.600" : "ink.400"}>
          <Flex
            w="48px"
            h="28px"
            borderRadius="full"
            align="center"
            justify="center"
            bg={isActive ? "brand.50" : "transparent"}
            transition="all 0.15s"
          >
            <AppIcon name={icon} size={18} />
          </Flex>
          <Text fontSize="11px" fontWeight={isActive ? 700 : 600} lineHeight={1}>
            {label}
          </Text>
        </Flex>
      )}
    </NavLink>
  );
}

export function MobileTopBar() {
  return (
    <Flex
      display={{ base: "flex", lg: "none" }}
      as="header"
      position="sticky"
      top={0}
      zIndex={100}
      h="60px"
      px={4}
      align="center"
      justify="space-between"
      bg="rgba(246,246,251,0.85)"
      backdropFilter="saturate(180%) blur(16px)"
      borderBottom="1px solid"
      borderColor="ink.100"
    >
      <NavLink to="/panel">
        <Logo size={30} />
      </NavLink>
      <UserMenu compact />
    </Flex>
  );
}

export function MobileTabBar() {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const logout = useLogout();
  const tabs = NAV_ITEMS.filter((item) => item.tab);

  return (
    <>
      <Flex
        display={{ base: "flex", lg: "none" }}
        as="nav"
        position="fixed"
        bottom={0}
        insetX={0}
        zIndex={100}
        bg="rgba(255,255,255,0.92)"
        backdropFilter="saturate(180%) blur(16px)"
        borderTop="1px solid"
        borderColor="ink.100"
        px={2}
        pt={1}
        pb="max(4px, env(safe-area-inset-bottom))"
      >
        {tabs.map((tab) => (
          <TabButton key={tab.href} href={tab.href} icon={tab.icon} label={tab.short} />
        ))}
        <Flex as="button" flex={1} direction="column" align="center" justify="center" gap={1} h="56px" color="ink.400" onClick={onOpen} aria-label="Tüm sayfalar">
          <Flex w="48px" h="28px" align="center" justify="center">
            <Box as="i" className="icon-menu-toggle" fontSize="16px" />
          </Flex>
          <Text fontSize="11px" fontWeight={600} lineHeight={1}>
            Menü
          </Text>
        </Flex>
      </Flex>

      <Drawer isOpen={isOpen} onClose={onClose} placement="bottom">
        <DrawerOverlay />
        <DrawerContent borderTopRadius="28px" maxH="85vh">
          <Box w="40px" h="4px" bg="ink.200" borderRadius="full" mx="auto" mt={3} />
          <DrawerCloseButton top={4} />
          <DrawerBody px={4} pt={4} pb="max(24px, env(safe-area-inset-bottom))">
            <Box px={3} mb={4}>
              <Logo size={28} />
            </Box>
            <NavSections onNavigate={onClose} />
            <Button
              mt={6}
              w="100%"
              variant="outline"
              color="danger.500"
              onClick={() => {
                onClose();
                logout();
              }}
            >
              Çıkış yap
            </Button>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </>
  );
}
