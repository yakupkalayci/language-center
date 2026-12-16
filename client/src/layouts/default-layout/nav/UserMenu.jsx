import { Avatar, Box, Flex, Menu, MenuButton, MenuItem, MenuList, MenuDivider, Text } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import useAuthStore from "../../../store/auth/authStore";
import useLogout from "./useLogout";

function UserMenu({ compact = false }) {
  const navigate = useNavigate();
  const { userData } = useAuthStore();
  const logout = useLogout();
  const fullName = [userData?.firstName, userData?.lastName].filter(Boolean).join(" ");

  return (
    <Menu autoSelect={false} placement={compact ? "bottom-end" : "top-start"}>
      <MenuButton
        as={Box}
        cursor="pointer"
        borderRadius="14px"
        p={compact ? 0 : 2}
        _hover={compact ? undefined : { bg: "ink.100" }}
        aria-label="Hesap menüsü"
      >
        <Flex align="center" gap={3}>
          <Avatar size="sm" name={fullName || userData?.email} bg="brand.600" color="white" />
          {!compact && (
            <Box minW={0}>
              <Text fontWeight={700} fontSize="14px" noOfLines={1}>
                {fullName || "Hesabım"}
              </Text>
              <Text fontSize="12px" color="ink.500" noOfLines={1}>
                {userData?.email}
              </Text>
            </Box>
          )}
        </Flex>
      </MenuButton>
      <MenuList zIndex={1500}>
        <MenuItem onClick={() => navigate("/profilim")}>Profilim</MenuItem>
        <MenuItem onClick={() => navigate("/ayarlar")}>Ayarlar</MenuItem>
        <MenuDivider borderColor="ink.100" />
        <MenuItem color="danger.500" onClick={logout}>
          Çıkış yap
        </MenuItem>
      </MenuList>
    </Menu>
  );
}

export default UserMenu;
