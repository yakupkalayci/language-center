import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Box, Container, SimpleGrid, Heading, Text, useDisclosure, useToast } from "@chakra-ui/react";
import GameCard from "../../components/card/GameCard";
import WordMatchingGameModal from "../../components/modal/game-modals/word-matching-game/WordMatchingGameModal";
import QuizGame from "../../components/games/QuizGame";
import ListenWriteGame from "../../components/games/ListenWriteGame";
import LetterGame from "../../components/games/LetterGame";
import TrueFalseGame from "../../components/games/TrueFalseGame";
import NotEnoughWordsModal from "../../components/games/NotEnoughWordsModal";
import WordModal from "../../components/modal/word-modal/WordModal";
import { addWord, getRandomWords } from "../../services/word";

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
  const navigate = useNavigate();
  const [totalWords, setTotalWords] = useState(null);
  const [blockedGame, setBlockedGame] = useState(null);
  const [isSavingWord, setIsSavingWord] = useState(false);
  const addWordModal = useDisclosure();
  const [openGame, setOpenGame] = useState(null);
  const [matchingWords, setMatchingWords] = useState([]);
  const [loadingGame, setLoadingGame] = useState(null);
  const matching = useDisclosure();

  // Kelime sayısını öğrenmek için tek kelimelik hafif istek.
  const refreshTotal = useCallback(async () => {
    try {
      const res = await getRandomWords(1);
      const total = res.data.data.total;
      setTotalWords(total);
      return total;
    } catch {
      setTotalWords(null);
      return null;
    }
  }, []);

  useEffect(() => {
    refreshTotal();
  }, [refreshTotal]);

  const warnNotEnough = (game) => setBlockedGame(game);

  // Uyarıdaki "Kelime ekle": sayfadan çıkmadan kelime ekleme penceresi.
  const handleAddWordClick = () => {
    addWordModal.onOpen();
  };

  const handleSaveWord = async (data) => {
    try {
      setIsSavingWord(true);
      const res = await addWord(data);
      if (res.data.status !== "success") return;
      toast({ title: "Kelime eklendi", status: "success", duration: 2500 });
      const total = await refreshTotal();
      // Yeterli kelimeye ulaşıldıysa uyarıyı kapat; oyun artık açılabilir.
      if (blockedGame && total !== null && total >= blockedGame.minWords) {
        toast({
          title: `${blockedGame.name} hazır`,
          description: "Artık oynayabilirsin.",
          status: "info",
          duration: 3000,
        });
        setBlockedGame(null);
      }
    } catch (err) {
      toast({
        title: "Kelime eklenemedi",
        description: err?.response?.data?.error?.description || "Bilinmeyen bir hata oluştu.",
        status: "error",
        duration: 4000,
      });
    } finally {
      setIsSavingWord(false);
    }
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

      <NotEnoughWordsModal
        game={blockedGame}
        totalWords={totalWords}
        isOpen={Boolean(blockedGame) && !addWordModal.isOpen}
        onClose={() => setBlockedGame(null)}
        onAddWord={handleAddWordClick}
        onBrowsePacks={() => navigate("/kelime-paketleri")}
      />
      <WordModal
        isOpen={addWordModal.isOpen}
        onClose={addWordModal.onClose}
        modalType="add"
        handleSaveWord={handleSaveWord}
        isActionLoading={isSavingWord}
      />
    </Container>
  );
}

export default WordGamesPage;
