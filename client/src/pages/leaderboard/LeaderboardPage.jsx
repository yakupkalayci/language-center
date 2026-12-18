import { useState } from "react";
import { Box, Button, Container, Flex, Heading, Text } from "@chakra-ui/react";
import useLeaderboard from "../../hooks/useLeaderboard";
import PeriodSwitch from "../../components/leaderboard/PeriodSwitch";
import MyRankCard from "../../components/leaderboard/MyRankCard";
import LeaderboardRow from "../../components/leaderboard/LeaderboardRow";
import Loader from "../../components/common/Loader";

const PERIOD_LABELS = { week: "son 7 gün", month: "son 30 gün" };

function LeaderboardPage() {
  const [period, setPeriod] = useState("week");
  const { data, isLoading, error, retry } = useLeaderboard(period);

  const entries = data?.entries || [];
  const me = data?.me;
  const meInTop = entries.some((entry) => entry.isMe);
  const scoring = data?.scoring;

  return (
    <Container maxW="860px">
      <Flex
        justify="space-between"
        align={{ base: "stretch", sm: "flex-end" }}
        direction={{ base: "column", sm: "row" }}
        gap={4}
        mb={{ base: 5, md: 6 }}
      >
        <Box>
          <Heading as="h1" variant="pageTitle">
            Sıralama
          </Heading>
          <Text color="ink.500" mt={1}>
            En düzenli kelime ekleyen ve tekrar eden ilk 20 kişi.
          </Text>
        </Box>
        <PeriodSwitch value={period} onChange={setPeriod} />
      </Flex>

      {isLoading && !data ? (
        <Loader fullPage />
      ) : error ? (
        <Flex layerStyle="card" direction="column" align="center" gap={3} py={10} textAlign="center">
          <Text color="danger.500" fontWeight={600}>
            Sıralama yüklenemedi.
          </Text>
          <Button size="sm" variant="outline" onClick={retry}>
            Tekrar dene
          </Button>
        </Flex>
      ) : (
        <Flex direction="column" gap={{ base: 4, md: 6 }} opacity={isLoading ? 0.6 : 1} transition="opacity 0.2s">
          <MyRankCard me={me} totalParticipants={data?.totalParticipants} periodLabel={PERIOD_LABELS[period]} />

          <Box layerStyle="card" p={{ base: 2, md: 3 }}>
            {entries.length === 0 ? (
              <Flex direction="column" align="center" gap={2} py={10} px={4} textAlign="center">
                <Text fontSize="32px">🏆</Text>
                <Text fontWeight={700}>Bu dönemde henüz kimse puan almadı</Text>
                <Text color="ink.500">İlk sırayı kapmak için bugün bir kelime ekle.</Text>
              </Flex>
            ) : (
              <Flex direction="column" gap={1}>
                {entries.map((entry) => (
                  <LeaderboardRow key={`${entry.rank}-${entry.name}-${entry.isMe}`} entry={entry} />
                ))}
                {!meInTop && me?.rank != null && (
                  <>
                    <Text textAlign="center" color="ink.400" fontWeight={700} py={1} aria-hidden="true">
                      ⋯
                    </Text>
                    <LeaderboardRow entry={me} />
                  </>
                )}
              </Flex>
            )}
          </Box>

          {scoring && (
            <Box layerStyle="card" p={{ base: 4, md: 5 }}>
              <Text fontWeight={800}>Puanlar nasıl hesaplanır?</Text>
              <Flex mt={3} gap={{ base: 2, md: 3 }} wrap="wrap">
                {[
                  { value: `+${scoring.activeDay}`, label: "çalıştığın her gün" },
                  { value: `+${scoring.wordAdded}`, label: "her yeni kelime" },
                  { value: `+${scoring.wordReviewed}`, label: "her tekrar" },
                ].map((item) => (
                  <Flex key={item.label} align="center" gap={2} bg="ink.50" borderRadius="full" pl={1.5} pr={3} py={1.5}>
                    <Text bg="brand.600" color="white" fontWeight={800} fontSize="13px" borderRadius="full" px={2} py={0.5}>
                      {item.value}
                    </Text>
                    <Text fontSize="14px" color="ink.700" fontWeight={600}>
                      {item.label}
                    </Text>
                  </Flex>
                ))}
              </Flex>
              <Text mt={3} fontSize="13px" color="ink.500">
                Düzenlilik en çok puanı getirir. Günde en fazla {scoring.dailyCap} yeni kelime ve {scoring.dailyCap} tekrar
                sayılır. Hazır paketlerden eklenen kelimeler ekleme puanı getirmez, ama tekrar ettikçe puan
                kazandırır. Listede yalnızca adın ve soyadının baş harfi görünür.
              </Text>
            </Box>
          )}
        </Flex>
      )}
    </Container>
  );
}

export default LeaderboardPage;
