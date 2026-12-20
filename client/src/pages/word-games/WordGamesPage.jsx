import { useEffect, useState } from "react";
import { Box, Container, SimpleGrid, Heading, Text, useDisclosure, useToast } from "@chakra-ui/react";
import GameCard from "../../components/card/GameCard";
import WordMatchingGameModal from "../../components/modal/game-modals/word-matching-game/WordMatchingGameModal";
import QuizGame from "../../components/games/QuizGame";
import ListenWriteGame from "../../components/games/ListenWriteGame";
import LetterGame from "../../components/games/LetterGame";
import TrueFalseGame from "../../components/games/TrueFalseGame";
import { getRandomWords } from "../../services/word";

const MATCHING_MAX_WORDS = 10;

const GAMES = [
  {
    id: "matching",
    name: "Eşleştirme",
    icon: "🧩",
    description: "Kelimeleri anlamlarıyla eşleştir.",
    minWords: 2,
  },
  {
    id: "quiz",
    name: "Hızlı Test",
    icon: "✅",
    description: "Dört şıktan doğru anlamı seç.",
    minWords: 4,
  },
  {
    id: "listen",
    name: "Dinle ve Yaz",
    icon: "🎧",
    description: "Duyduğun kelimeyi doğru yaz.",
    minWords: 1,
  },
  {
    id: "letters",
    name: "Harfleri Diz",
    icon: "🔤",
    description: "Karışık harflerden kelimeyi kur.",
    minWords: 1,
  },
  {
    id: "truefalse",
    name: "Doğru mu, Yanlış mı?",
    icon: "⚡",
    description: "60 saniyede olabildiğince çok doğru cevap.",
    minWords: 2,
  },
];

function WordGamesPage() {
  const toast = useToast();
  const [totalWords, setTotalWords] = useState(null);
  const [openGame, setOpenGame] = useState(null);
  const [matchingWords, setMatchingWords] = useState([]);
  const [loadingGame, setLoadingGame] = useState(null);
  const matching = useDisclosure();

  // Kelime sayısını öğrenmek için tek kelimelik hafif istek.
  useEffect(() => {
    getRandomWords(1)
      .then((res) => setTotalWords(res.data.data.total))
      .catch(() => setTotalWords(null));
  }, []);

  const warnNotEnough = (game) => {
    toast({
      title: "Yeterli kelime yok",
      description: `${game.name} için listende en az ${game.minWords} kelime olmalı.`,
      status: "info",
      duration: 5000,
      isClosable: true,
    });
  };

  const openMatching = async (game) => {
    try {
      setLoadingGame(game.id);
      const res = await getRandomWords(MATCHING_MAX_WORDS);
      const { words } = res.data.data;
      if (words.length < game.minWords) {
        warnNotEnough(game);
        return;
      }
      setMatchingWords(words);
      matching.onOpen();
    } catch {
      toast({ title: "Hata", description: "Kelimeler yüklenemedi.", status: "error", duration: 4000 });
    } finally {
      setLoadingGame(null);
    }
  };

  const handleOpen = (game) => {
    if (totalWords !== null && totalWords < game.minWords) {
      warnNotEnough(game);
      return;
    }
    if (game.id === "matching") {
      openMatching(game);
      return;
    }
    setOpenGame(game.id);
  };

  const closeGame = () => setOpenGame(null);

  return (
    <Container>
      <Box mb={{ base: 5, md: 6 }}>
        <Heading as="h1" variant="pageTitle">
          Kelime oyunları
        </Heading>
        <Text color="ink.500" mt={1}>
          Kelimelerini oynayarak pekiştir. Her oyun tüm listenden rastgele kelime seçer.
        </Text>
      </Box>

      <SimpleGrid columns={{ base: 1, sm: 2, lg: 3 }} spacing={4}>
        {GAMES.map((game) => (
          <GameCard
            key={game.id}
            gameInfo={{
              ...game,
              meta: `En az ${game.minWords} kelime`,
              isLoading: loadingGame === game.id,
              onClick: () => handleOpen(game),
            }}
          />
        ))}
      </SimpleGrid>

      <WordMatchingGameModal isOpen={matching.isOpen} onClose={matching.onClose} words={matchingWords} />
      <QuizGame isOpen={openGame === "quiz"} onClose={closeGame} />
      <ListenWriteGame isOpen={openGame === "listen"} onClose={closeGame} />
      <LetterGame isOpen={openGame === "letters"} onClose={closeGame} />
      <TrueFalseGame isOpen={openGame === "truefalse"} onClose={closeGame} />
    </Container>
  );
}

export default WordGamesPage;
