import { useEffect } from "react";
import { Box, Button, Container, Flex, Grid, GridItem, Heading, Text } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import DashboardCard from "../../components/card/DashboardCard";
import useDailywordModalStore from "../../store/modal/dailyWordModalStore";
import useAuthStore from "../../store/auth/authStore";
import RankTeaser from "../../components/leaderboard/RankTeaser";

const dashboardCards = [
  { id: 0, type: "day", title: "Günün kelimeleri", link: "/gunun-kelimeleri" },
  { id: 1, type: "week", title: "Haftanın kelimeleri", link: "/haftanin-kelimeleri" },
  { id: 2, type: "month", title: "Ayın kelimeleri", link: "/ayin-kelimeleri" },
  { id: 3, type: "", title: "Tüm kelimeler", link: "/kelime-listesi" },
];

const quickActions = [
  { label: "Eşleştirme oyunu", icon: "videogame", href: "/kelime-oyunlari" },
  { label: "Öğrendiklerim", icon: "leaderboard", href: "/ogrenilen-kelimeler" },
  { label: "Film & dizi", icon: "video-library", href: "/film-dizi-video-kelimeleri" },
  { label: "Ayarlar", icon: "settings", href: "/ayarlar" },
];

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 6) return "İyi geceler";
  if (hour < 12) return "Günaydın";
  if (hour < 18) return "İyi günler";
  return "İyi akşamlar";
}

function DashboardPage() {
  const { open, isOpen, words, stats, isLoading, fetchWords } = useDailywordModalStore();
  const { userData } = useAuthStore();
  const navigate = useNavigate();
  // Ayardaki hedefi değil, gerçekten tekrar bekleyen kelime sayısını göster.
  // Tekrar penceresi kapandığında sayı tazelenir.
  const pendingCount = words?.length || 0;
  const hasPending = pendingCount > 0;
  const doneToday = !hasPending && stats?.reviewedToday > 0;
  const hasNoWords = stats && !stats.totalWords;

  useEffect(() => {
    if (!isOpen) fetchWords();
  }, [isOpen, fetchWords]);
  const today = new Date().toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" });

  return (
    <Container>
      <Box mb={{ base: 5, md: 8 }}>
        <Text color="ink.500" fontSize="14px" fontWeight={600} textTransform="capitalize">
          {today}
        </Text>
        <Heading as="h1" variant="pageTitle" mt={1}>
          {getGreeting()}
          {userData?.firstName ? `, ${userData.firstName}` : ""} 👋
        </Heading>
      </Box>

      {/* Günlük çalışma kartı */}
      <Box
        position="relative"
        overflow="hidden"
        borderRadius="24px"
        bgGradient="linear(135deg, brand.700 0%, brand.500 70%, accent.400 140%)"
        color="white"
        p={{ base: 6, md: 8 }}
        mb={{ base: 5, md: 6 }}
      >
        <Box position="absolute" right="-40px" top="-40px" w="180px" h="180px" borderRadius="full" bg="whiteAlpha.100" />
        <Box position="absolute" right="60px" bottom="-60px" w="140px" h="140px" borderRadius="full" bg="whiteAlpha.100" />
        <Flex position="relative" direction={{ base: "column", md: "row" }} justify="space-between" align={{ md: "center" }} gap={6}>
          <Box>
            <Text fontSize="13px" fontWeight={700} letterSpacing="0.06em" textTransform="uppercase" color="brand.100">
              Bugünün tekrarı
            </Text>
            <Heading as="h2" color="white" fontSize={{ base: "24px", md: "28px" }} mt={2}>
              {isLoading && !hasPending
                ? "Bugünün kelimeleri hazırlanıyor"
                : hasPending
                  ? `${pendingCount} kelime seni bekliyor`
                  : doneToday
                    ? "Bugünkü tekrarını tamamladın 🎉"
                    : hasNoWords
                      ? "İlk kelimeni ekle"
                      : "Bugün tekrar edecek kelimen yok"}
            </Heading>
            <Text mt={2} color="brand.100" maxW="440px">
              {isLoading || hasPending
                ? "Birkaç dakikalık tekrarla kelimeleri kalıcı hafızana taşı."
                : doneToday
                  ? "Yarın yeni kelimeler ve tekrar zamanı gelenler seni bekliyor."
                  : hasNoWords
                    ? "Hazır bir paketle hemen başla ya da karşılaştığın kelimeleri kendin ekle."
                    : "Yeni kelimeler ekle, bir sonraki tekrarında karşına çıksın."}
            </Text>
          </Box>
          <Flex gap={3} direction={{ base: "column", sm: "row" }}>
            {hasPending && (
              <Button variant="light" size="lg" onClick={() => open()}>
                Tekrara başla
              </Button>
            )}
            {hasNoWords && (
              <Button variant="light" size="lg" onClick={() => navigate("/kelime-paketleri")}>
                Hazır paket seç
              </Button>
            )}
            <Button
              size="lg"
              bg="whiteAlpha.200"
              color="white"
              _hover={{ bg: "whiteAlpha.300" }}
              onClick={() => navigate("/gunun-kelimeleri")}
            >
              Kelime ekle
            </Button>
          </Flex>
        </Flex>
      </Box>

      <RankTeaser />

      {/* Kelime paketleri: listesi olan kullanıcılar da istediği paketten kelime ekleyebilir */}
      {!hasNoWords && (
        <Flex
          as="button"
          w="100%"
          textAlign="left"
          layerStyle="cardInteractive"
          align="center"
          gap={4}
          p={4}
          mb={{ base: 5, md: 6 }}
          onClick={() => navigate("/kelime-paketleri")}
        >
          <Flex layerStyle="iconChip">
            <Box as="i" className="icon-library-books" fontSize="20px" />
          </Flex>
          <Box flex={1} minW={0}>
            <Text fontWeight={800} noOfLines={1}>Hazır kelime paketleri</Text>
            <Text fontSize="14px" color="ink.500" noOfLines={1}>
              Günlük, akademik ve dizi-film paketlerinden istediğin kelimeleri listene ekle.
            </Text>
          </Box>
          <Text fontSize="14px" fontWeight={700} color="brand.600" flexShrink={0}>
            Göz at →
          </Text>
        </Flex>
      )}

      {/* Hızlı erişim */}
      <Grid templateColumns={{ base: "repeat(2, 1fr)", md: "repeat(4, 1fr)" }} gap={{ base: 3, md: 4 }} mb={{ base: 5, md: 6 }}>
        {quickActions.map((action) => (
          <Flex
            key={action.href}
            as="button"
            layerStyle="cardInteractive"
            align="center"
            gap={3}
            p={4}
            textAlign="left"
            onClick={() => navigate(action.href)}
          >
            <Box layerStyle="iconChip" w="40px" h="40px" borderRadius="12px">
              <Box as="i" className={`icon-${action.icon}`} fontSize="18px" />
            </Box>
            <Text fontWeight={700} fontSize="14px">
              {action.label}
            </Text>
          </Flex>
        ))}
      </Grid>

      <Grid templateColumns={{ base: "1fr", md: "repeat(2, 1fr)" }} gap={{ base: 4, md: 6 }}>
        {dashboardCards.map((card) => (
          <GridItem key={card.id}>
            <DashboardCard cardInfo={card} />
          </GridItem>
        ))}
      </Grid>
    </Container>
  );
}

export default DashboardPage;
