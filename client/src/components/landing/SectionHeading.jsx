import { Box, Heading, Text } from "@chakra-ui/react";

function SectionHeading({ eyebrow, title, desc, align = "center" }) {
  return (
    <Box textAlign={align} maxW="640px" mx={align === "center" ? "auto" : 0}>
      {eyebrow && <Text textStyle="eyebrow">{eyebrow}</Text>}
      <Heading as="h2" mt={3} fontSize={{ base: "30px", md: "40px" }} lineHeight={1.15}>
        {title}
      </Heading>
      {desc && (
        <Text mt={4} fontSize={{ base: "16px", md: "18px" }} color="ink.500">
          {desc}
        </Text>
      )}
    </Box>
  );
}

export default SectionHeading;
