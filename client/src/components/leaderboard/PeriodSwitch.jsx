import { Button, Flex } from "@chakra-ui/react";

const OPTIONS = [
  { value: "week", label: "Son 7 gün" },
  { value: "month", label: "Son 30 gün" },
];

function PeriodSwitch({ value, onChange }) {
  return (
    <Flex bg="ink.100" p={1} borderRadius="full" role="tablist" w={{ base: "100%", sm: "auto" }}>
      {OPTIONS.map((option) => {
        const isActive = option.value === value;
        return (
          <Button
            key={option.value}
            role="tab"
            aria-selected={isActive}
            flex={1}
            size="sm"
            h="36px"
            px={4}
            variant="ghost"
            bg={isActive ? "white" : "transparent"}
            color={isActive ? "ink.900" : "ink.500"}
            boxShadow={isActive ? "card" : "none"}
            _hover={{ bg: isActive ? "white" : "ink.200" }}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </Button>
        );
      })}
    </Flex>
  );
}

export default PeriodSwitch;
