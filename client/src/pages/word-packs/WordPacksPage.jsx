import { useCallback, useEffect, useState } from "react";
import { Box, Button, Container, Flex, Grid, Heading, Text, useToast } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import Loader from "../../components/common/Loader";
import { getWordPacks, addWordPack } from "../../services/packs";
import useDailywordModalStore from "../../store/modal/dailyWordModalStore";
import PackWordsModal from "../../components/modal/pack-words-modal/PackWordsModal";

function PackCard({ pack, onAdd, onPick, isAdding }) {
  const remaining = pack.wordCount - pack.addedCount;
  const isComplete = remaining === 0;
  const isPartial = pack.addedCount > 0 && !isComplete;

  return (
    <Flex layerStyle="card" direction="column" gap={4} p={{ base: 5, md: 6 }} minW={0}>
      <Flex justify="space-between" align="center" gap={3}>
        <Box layerStyle="iconChip" w="44px" h="44px" borderRadius="12px">
          <Box as="i" className="icon-library-books" fontSize="20px" />
        </Box>
        <Text fontSize="12px" fontWeight={800} letterSpacing="0.06em" color="brand.700" bg="brand.50" px={2.5} py={1} borderRadius="full">
          {pack.level}
        </Text>
      </Flex>

      <Box>
        <Heading as="h2" fontSize="18px">{pack.title}</Heading>
        <Text color="ink.500" mt={1} fontSize="14px">{pack.description}</Text>
      </Box>

      <Flex wrap="wrap" gap={2}>
        {pack.preview.map((word) => (
          <Text key={word} fontSize="13px" fontWeight={600} color="ink.700" bg="ink.50" px={2.5} py={1} borderRadius="full">
            {word}
          </Text>
        ))}
        <Text fontSize="13px" color="ink.500" px={1} py={1}>
          +{pack.wordCount - pack.preview.length} kelime
        </Text>
      </Flex>

      <Flex mt="auto" gap={2} wrap="wrap">
        <Button flex="1 1 140px" variant="outline" onClick={() => onPick(pack)}>
          {isComplete ? "Kelimeleri gör" : "Kelimeleri seç"}
        </Button>
        <Button
          flex="1 1 140px"
          variant={isComplete ? "outline" : "primary"}
          isDisabled={isComplete}
          isLoading={isAdding}
          loadingText="Ekleniyor"
          onClick={() => onAdd(pack)}
        >
          {isComplete
            ? "Listende ✓"
            : isPartial
              ? `Kalan ${remaining} kelimeyi ekle`
              : `Tümünü ekle (${pack.wordCount})`}
        </Button>
      </Flex>
    </Flex>
  );
}

function WordPacksPage() {
  const toast = useToast();
  const navigate = useNavigate();
  const { open: openReview, stats } = useDailywordModalStore();
  const [packs, setPacks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [addingId, setAddingId] = useState(null);
  const [pickPackId, setPickPackId] = useState(null);

  const loadPacks = useCallback(async () => {
    setError(null);
    try {
      setPacks(await getWordPacks());
    } catch {
      setError("Paketler yüklenemedi.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPacks();
  }, [loadPacks]);

  // words verilmezse paketin tamamı eklenir.
  const handleAdd = async (pack, words) => {
    const isFirstWords = stats?.totalWords === 0;
    setAddingId(pack.id);
    try {
      const result = await addWordPack(pack.id, words);
      setPickPackId(null);
      await loadPacks();
      toast({
        status: result.added ? "success" : "info",
        title: result.title,
        description: result.added
          ? "Her gün günlük hedefin kadarı tekrarına gelecek."
          : undefined,
        duration: 6000,
        isClosable: true,
      });
      // İlk kelimelerini ekleyen kullanıcı doğrudan tekrara geçer;
      // listesi olan kullanıcı başka paketlere bakmaya devam edebilir.
      if (result.added && isFirstWords) {
        navigate("/panel");
        openReview();
      }
    } catch {
      toast({ status: "error", title: "Paket eklenemedi", description: "Lütfen tekrar dene." });
    } finally {
      setAddingId(null);
    }
  };

  return (
    <Container>
      <Box mb={{ base: 5, md: 6 }}>
        <Heading as="h1" variant="pageTitle">Kelime paketleri</Heading>
        <Text color="ink.500" mt={1} maxW="620px">
          Paketin tamamını ya da yalnızca istediğin kelimeleri listene ekle. Kelimeler anlamı, örnek cümlesi
          ve eş anlamlılarıyla eklenir; her gün birkaçı tekrarına gelir. Listende olanlar tekrar eklenmez.
        </Text>
      </Box>

      {isLoading ? (
        <Loader fullPage />
      ) : error ? (
        <Flex layerStyle="card" direction="column" align="center" gap={3} py={10} textAlign="center">
          <Text color="danger.500" fontWeight={600}>{error}</Text>
          <Button size="sm" variant="outline" onClick={loadPacks}>Tekrar dene</Button>
        </Flex>
      ) : (
        <Grid templateColumns={{ base: "1fr", md: "repeat(2, 1fr)", xl: "repeat(3, 1fr)" }} gap={{ base: 4, md: 6 }}>
          {packs.map((pack) => (
            <PackCard
              key={pack.id}
              pack={pack}
              onAdd={(p) => handleAdd(p)}
              onPick={(p) => setPickPackId(p.id)}
              isAdding={addingId === pack.id && !pickPackId}
            />
          ))}
        </Grid>
      )}

      <PackWordsModal
        packId={pickPackId}
        isOpen={Boolean(pickPackId)}
        onClose={() => setPickPackId(null)}
        isAdding={Boolean(pickPackId) && addingId === pickPackId}
        onAdd={(words) => handleAdd({ id: pickPackId }, words)}
      />
    </Container>
  );
}

export default WordPacksPage;
