import { Box, Flex, Text } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import useLeaderboard from "../../hooks/useLeaderboard";
import AppIcon from "../common/AppIcon";

// Panel ana sayfasında haftalık sırayı gösteren kısa kart.
function RankTeaser() {
  const navigate = useNavigate();
  const { data, isLoading, error } = useLeaderboard("week");

  if (error) return null;

  const me = data?.me;
  const hasRank = me?.rank != null;
  const leader = data?.entries?.[0];

  let title = "Sıralamaya göz at";
  let subtitle = "En düzenli çalışanları gör.";
  if (!isLoading && data) {
    if (hasRank) {
      title = `Bu hafta ${me.rank}. sıradasın`;
      subtitle = `${me.score} puan · ${data.totalParticipants} kişi arasında`;
    } else {
      title = "Bu hafta henüz sıralamada değilsin";
      subtitle = leader ? `Lider ${leader.score} puanla ${leader.name}` : "İlk puanı sen al.";
    }
  }

  return (
    <Flex
      as="button"
      w="100%"
      textAlign="left"
      layerStyle="cardInteractive"
      align="center"
      gap={4}
      p={4}
      mb={{ base: 5, md: 6 }}
      onClick={() => navigate("/siralama")}
    >
      <Flex layerStyle="iconChip" bg="accent.50" color="accent.600">
        <AppIcon name="trophy" size={22} />
      </Flex>
      <Box flex={1} minW={0}>
        <Text fontWeight={800} noOfLines={1}>
          {title}
        </Text>
        <Text fontSize="14px" color="ink.500" noOfLines={1}>
          {subtitle}
        </Text>
      </Box>
      <Text fontSize="14px" fontWeight={700} color="brand.600" flexShrink={0}>
        Gör →
      </Text>
    </Flex>
  );
}

export default RankTeaser;
