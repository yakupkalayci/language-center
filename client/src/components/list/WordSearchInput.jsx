import { IconButton, Input, InputGroup, InputLeftElement, InputRightElement } from "@chakra-ui/react";
import AppIcon from "../common/AppIcon";

// Kelime listelerinin üstündeki arama kutusu. Aramanın kendisi API'de yapılır.
function WordSearchInput({ value, onChange }) {
  return (
    <InputGroup size="lg" mb={{ base: 4, md: 5 }}>
      <InputLeftElement pointerEvents="none" color="ink.400" h="48px">
        <AppIcon name="search" size={20} />
      </InputLeftElement>
      <Input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape" && value) onChange("");
        }}
        placeholder="Kelime, anlam ya da benzer kelime ara"
        aria-label="Kelimelerde ara"
        maxLength={100}
        h="48px"
        fontSize="16px"
        bg="white"
        borderRadius="14px"
        pr="48px"
        sx={{ "&::-webkit-search-cancel-button": { display: "none" } }}
      />
      {value && (
        <InputRightElement h="48px" w="48px">
          <IconButton
            aria-label="Aramayı temizle"
            icon={<AppIcon name="close" size={18} />}
            size="sm"
            variant="ghost"
            color="ink.500"
            borderRadius="full"
            onClick={() => onChange("")}
          />
        </InputRightElement>
      )}
    </InputGroup>
  );
}

export default WordSearchInput;
