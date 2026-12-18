import { useCallback, useEffect, useState } from "react";
import { Box, Flex, Image, Text, useToast } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import PackWordsModal from "../../components/modal/pack-words-modal/PackWordsModal";
import { getMediaPack, getMediaPacks, addMediaPack } from "../../services/mediaPacks";

// Medya kelimeleri sayfasında hazır dizi/film paketleri: afişe tıklayınca kelime seçme
// penceresi açılır, seçilenler o yapımın koleksiyonuna ve tekrar listesine eklenir.
function MediaPacksSection({ onAdded }) {
  const [packs, setPacks] = useState([]);
  const [pickPackId, setPickPackId] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  const loadPacks = useCallback(async () => {
    try {
      setPacks(await getMediaPacks());
    } catch {
      setPacks([]);
    }
  }, []);

  useEffect(() => {
    loadPacks();
  }, [loadPacks]);

  const handleAdd = async (words) => {
    try {
      setIsAdding(true);
      const result = await addMediaPack(pickPackId, words);
      setPickPackId(null);
      toast({
        title: result.title,
        description: result.addedToList
          ? `${result.addedToList} kelime günlük tekrarına da eklendi.`
          : "Bu kelimeler zaten kelime listende olduğu için tekrarına yeniden eklenmedi.",
        status: "success",
      });
      onAdded?.();
      navigate(`/media/${result.mediaId}`);
    } catch (err) {
      toast({
        title: "Eklenemedi",
        description: err?.response?.data?.error?.description || "Kelimeler eklenirken bir hata oluştu.",
        status: "error",
      });
    } finally {
      setIsAdding(false);
    }
  };

  if (!packs.length) return null;

  return (
    <Box mb={{ base: 6, md: 8 }}>
      <Text fontWeight={800} fontSize="18px">Hazır dizi ve film paketleri</Text>
      <Text fontSize="14px" color="ink.500" mb={3}>
        İzlediğin yapımı seç, işine yarayacak kelimeleri koleksiyonuna ve günlük tekrarına ekle.
      </Text>
      <Flex gap={3} overflowX="auto" pb={2} mx={-1} px={1} sx={{ scrollSnapType: "x mandatory" }}>
        {packs.map((pack) => {
          const isComplete = pack.addedCount === pack.wordCount;
          return (
            <Box
              key={pack.id}
              as="button"
              textAlign="left"
              flex="0 0 auto"
              w={{ base: "132px", md: "150px" }}
              sx={{ scrollSnapAlign: "start" }}
              onClick={() => setPickPackId(pack.id)}
              aria-label={`${pack.title} kelimelerini seç`}
              data-group
            >
              <Box position="relative" borderRadius="14px" overflow="hidden" bg="ink.100" sx={{ aspectRatio: "2 / 3" }}>
                <Image
                  src={pack.poster}
                  alt={`${pack.title} afişi`}
                  w="100%"
                  h="100%"
                  objectFit="cover"
                  loading="lazy"
                  transition="transform 0.2s ease"
                  _groupHover={{ transform: "scale(1.04)" }}
                />
                {pack.addedCount > 0 && (
                  <Text
                    position="absolute"
                    top={2}
                    left={2}
                    bg={isComplete ? "success.600" : "white"}
                    color={isComplete ? "white" : "ink.700"}
                    fontSize="11px"
                    fontWeight={800}
                    borderRadius="full"
                    px={2}
                    py={0.5}
                  >
                    {isComplete ? "Tamamı eklendi" : `${pack.addedCount}/${pack.wordCount}`}
                  </Text>
                )}
              </Box>
              <Text mt={2} fontWeight={800} fontSize="14px" noOfLines={1}>{pack.title}</Text>
              <Text fontSize="12px" color="ink.500">
                {pack.kind} · {pack.year} · {pack.wordCount} kelime
              </Text>
            </Box>
          );
        })}
      </Flex>
      <Text fontSize="11px" color="ink.400" mt={1}>
        {"Afişler TMDB'den alınmıştır. Örnek cümleler yapımlardan alıntı değildir."}
      </Text>

      <PackWordsModal
        packId={pickPackId}
        isOpen={Boolean(pickPackId)}
        onClose={() => !isAdding && setPickPackId(null)}
        isAdding={isAdding}
        onAdd={handleAdd}
        loadPack={getMediaPack}
        addedLabel="Koleksiyonda"
        addedSummary="koleksiyonunda"
      />
    </Box>
  );
}

export default MediaPacksSection;
