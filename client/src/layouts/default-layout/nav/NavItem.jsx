import { Flex, Text } from "@chakra-ui/react";
import { NavLink } from "react-router-dom";
import AppIcon from "../../../components/common/AppIcon";

function NavItem({ href, icon, label, onClick }) {
  return (
    <NavLink to={href} onClick={onClick} end>
      {({ isActive }) => (
        <Flex
          align="center"
          gap={3}
          h="44px"
          px={3}
          borderRadius="12px"
          bg={isActive ? "brand.50" : "transparent"}
          color={isActive ? "brand.700" : "ink.600"}
          fontWeight={isActive ? 700 : 600}
          fontSize="15px"
          transition="all 0.15s"
          _hover={{ bg: isActive ? "brand.50" : "ink.100", color: isActive ? "brand.700" : "ink.900" }}
        >
          <Flex w="20px" justify="center">
            <AppIcon name={icon} size={18} />
          </Flex>
          <Text>{label}</Text>
        </Flex>
      )}
    </NavLink>
  );
}

export default NavItem;
