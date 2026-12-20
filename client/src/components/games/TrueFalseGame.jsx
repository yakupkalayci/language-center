import { useCallback, useEffect, useRef, useState } from "react";
import { Box, Button, Flex, Text } from "@chakra-ui/react";
import GameModal from "./GameModal";
import GameSetup from "./GameSetup";
import GameResult from "./GameResult";
import useGameSession from "./useGameSession";
import { sameMeaning } from "./answerUtils";

const ROUND_SECONDS = 60;

const pickRandom = (items) => items[Math.floor(Math.random() * items.length)];

// Yarı yarıya doğru eşleşme ya da başka bir kelimenin (farklı) anlamı.
function buildCard(pool, previousId) {
  const candidates = pool.length > 1 ? pool.filter((w) => w.id !== previousId) : pool;
  const word = pickRandom(candidates);
  const others = pool.filter((w) => w.id !== word.id && !sameMeaning(w.description, word.description));
  const showTrue = others.length === 0 || Math.random() < 0.5;
  return {
    word,
    meaning: showTrue ? word.description : pickRandom(others).description,
    isTrue: showTrue,
  };
}

function TrueFalseGame({ isOpen, onClose }) {
  const session = useGameSession({ minWords: 2, poolSize: 50 });
  const [card, setCard] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(ROUND_SECONDS);
  const [correct, setCorrect] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [mistakes, setMistakes] = useState([]);
  const [flash, setFlash] = useState(null);
  const flashTimer = useRef();

  const { phase, pool, finish } = session;

  // Tur başlayınca ilk kart ve sayaç.
  useEffect(() => {
    if (phase !== "play") return undefined;
    setCard(buildCard(pool));
    setSecondsLeft(ROUND_SECONDS);
    const interval = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(interval);
  }, [phase, pool]);

  useEffect(() => {
    if (phase === "play" && secondsLeft <= 0) finish();
  }, [phase, secondsLeft, finish]);

  useEffect(() => () => clearTimeout(flashTimer.current), []);

  const answer = useCallback(
    (saysTrue) => {
      if (!card || phase !== "play") return;
      const isRight = saysTrue === card.isTrue;
      setAnswered((n) => n + 1);
      if (isRight) {
        setCorrect((n) => n + 1);
        setStreak((s) => {
          const nextStreak = s + 1;
          setBestStreak((b) => Math.max(b, nextStreak));
          return nextStreak;
        });
      } else {
        setStreak(0);
        setMistakes((m) => (m.some((w) => w.id === card.word.id) ? m : [...m, card.word]));
      }
      setFlash(isRight ? "right" : "wrong");
      clearTimeout(flashTimer.current);
      flashTimer.current = setTimeout(() => setFlash(null), 350);
      setCard(buildCard(pool, card.word.id));
    },
    [card, phase, pool]
  );

  // Klavye: ← / → ya da Y / D tuşları.
  useEffect(() => {
    if (phase !== "play") return undefined;
    const onKey = (e) => {
      if (e.key === "ArrowLeft" || e.key.toLowerCase() === "y") answer(false);
      if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") answer(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, answer]);

  const resetRound = () => {
    setCard(null);
    setCorrect(0);
    setAnswered(0);
    setStreak(0);
    setBestStreak(0);
    setMistakes([]);
    setFlash(null);
  };

  const handleStart = () => {
    resetRound();
    session.start(0);
  };

  const handleClose = () => {
    resetRound();
    session.reset();
    onClose();
  };

  const borderColor = flash === "right" ? "success.500" : flash === "wrong" ? "danger.500" : "ink.100";

  return (
    <GameModal isOpen={isOpen} onClose={handleClose} title="Doğru mu, Yanlış mı?" subtitle={`${ROUND_SECONDS} saniyelik hızlı tur`}>
      {(phase === "setup" || phase === "loading") && (
        <GameSetup
          description="Bir kelime ve bir anlam göreceksin. Anlam doğruysa Doğru, değilse Yanlış de. 60 saniyede olabildiğince çok doğru cevap ver."
          showCount={false}
          error={session.error}
          isLoading={phase === "loading"}
          onStart={handleStart}
        >
          <Text fontSize="13px" color="ink.500">
            Klavyede ← Yanlış, → Doğru.
          </Text>
        </GameSetup>
      )}

      {phase === "play" && card && (
        <Box>
          <Flex justify="space-between" align="center" mb={4} fontWeight={700}>
            <Text color={secondsLeft <= 10 ? "danger.500" : "ink.700"} fontSize="20px">
              ⏱ {Math.max(secondsLeft, 0)} sn
            </Text>
            <Text color="ink.500" fontSize="14px">
              {correct} doğru · seri {streak}
            </Text>
          </Flex>
          <Box
            bg="white"
            borderRadius="20px"
            border="2px solid"
            borderColor={borderColor}
            transition="border-color 0.15s"
            py={{ base: 10, md: 12 }}
            px={4}
            textAlign="center"
            mb={4}
          >
            <Text fontSize={{ base: "28px", md: "32px" }} fontWeight={800} wordBreak="break-word">
              {card.word.word}
            </Text>
            <Text fontSize="13px" color="ink.400" my={2}>
              anlamı
            </Text>
            <Text fontSize={{ base: "20px", md: "22px" }} fontWeight={600} color="brand.700" wordBreak="break-word">
              {card.meaning}
            </Text>
          </Box>
          <Flex gap={3}>
            <Button flex={1} size="lg" h="64px" variant="danger" onClick={() => answer(false)}>
              ✕ Yanlış
            </Button>
            <Button flex={1} size="lg" h="64px" bg="success.500" color="white" _hover={{ bg: "success.600" }} onClick={() => answer(true)}>
              ✓ Doğru
            </Button>
          </Flex>
        </Box>
      )}

      {phase === "result" && (
        <GameResult
          correct={correct}
          total={answered}
          stats={[
            { label: "cevap", value: answered },
            { label: "en uzun seri", value: bestStreak },
          ]}
          mistakes={mistakes}
          onRestart={handleStart}
          onClose={handleClose}
        />
      )}
    </GameModal>
  );
}

export default TrueFalseGame;
