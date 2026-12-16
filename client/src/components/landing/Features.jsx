import { Box, Heading, SimpleGrid, Text } from "@chakra-ui/react";
import SectionHeading from "./SectionHeading";

const features = [
  {
    icon: "library-books",
    title: "Kişisel kelime defteri",
    desc: "Kelimeyi, anlamını, örnek cümleni ve notlarını tek yerde tut.",
  },
  {
    icon: "calendar-day",
    title: "Günlük tekrar",
    desc: "Her gün listenden seçilen birkaç kelimeyle kısa bir tekrar yap. Sayıyı sen belirle.",
  },
  {
    icon: "volume-up",
    title: "Sesli telaffuz",
    desc: "Her kelimeyi Amerikan ya da İngiliz aksanıyla tek dokunuşla dinle.",
  },
  {
    icon: "videogame",
    title: "Kelime oyunları",
    desc: "Eşleştirme oyunuyla kelimeleri eğlenerek pekiştir.",
  },
  {
    icon: "calendar-week",
    title: "Gün, hafta, ay listeleri",
    desc: "Eklediğin kelimeler zamanla otomatik olarak haftalık ve aylık listelere geçer.",
  },
  {
    icon: "leaderboard",
    title: "İlerleme grafiği",
    desc: "Hangi gün kaç kelime öğrendiğini grafikte gör, motivasyonunu koru.",
  },
];

function Features() {
  return (
    <Box id="ozellikler" scrollMarginTop="80px" maxW="1200px" mx="auto" px={{ base: 4, md: 6, lg: 8 }} py={{ base: 16, md: 24 }}>
      <SectionHeading
        eyebrow="Özellikler"
        title="Kelime öğrenmek için ihtiyacın olan her şey"
        desc="Karmaşık değil. Kaydet, tekrar et, pekiştir."
      />
      <SimpleGrid columns={{ base: 1, sm: 2, lg: 3 }} spacing={{ base: 4, md: 5 }} mt={{ base: 10, md: 14 }}>
        {features.map((f) => (
          <Box key={f.title} layerStyle="cardInteractive" p={6}>
            <Box layerStyle="iconChip">
              <Box as="i" className={`icon-${f.icon}`} fontSize="20px" />
            </Box>
            <Heading as="h3" fontSize="18px" mt={5}>
              {f.title}
            </Heading>
            <Text mt={2} color="ink.500" fontSize="15px">
              {f.desc}
            </Text>
          </Box>
        ))}
      </SimpleGrid>
    </Box>
  );
}

export default Features;
