import { Box, Flex, Text, Image } from "@chakra-ui/react"

function GameCard({ gameInfo }) {

    const { name, image, onClick } = gameInfo;

    return (
        <Box
            as="button"
            w="100%"
            layerStyle="cardInteractive"
            padding={6}
            height={"100%"}
            cursor={"pointer"}
            onClick={onClick}
        >
            <Flex
                flexDir="column"
                justifyContent={"center"}
                alignItems={"center"}
                gap={4}
            >
                <Image 
                    src={image}
                    height={"120px"}
                />
                <Text fontWeight={"bold"}>{name}</Text>
            </Flex>
        </Box>
    )
}

export default GameCard