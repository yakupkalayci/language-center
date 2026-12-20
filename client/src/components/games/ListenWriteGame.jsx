import { useEffect, useRef, useState } from "react";
import { Box, Button, Flex, IconButton, Input, Text } from "@chakra-ui/react";
import GameModal from "./GameModal";
import GameSetup from "./GameSetup";
import GameProgress from "./GameProgress";
import GameResult from "./GameResult";
import useGameSession from "./useGameSession";
import { normalizeAnswer } from "./answerUtils";
import { speakText } from "../../utils/speech";
import useAuthStore from "../../store/auth/authStore";
import { accentMap } from "../../common/constants/accents";

const speechSupported = typeof window !== "undefined" && "speechSynthesis" in window;

function ListenWriteGame({ isOpen, onClose }) {
  const session = useGameSession({ minWords: 1 });
  const { userData } = useAuthStore();
  const accent = accentMap[userData?.settings?.accentChoice] || "en-US";

  const [count, setCount] = useState(10);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState(null); // null | "right" | "wrong"
  const [showHint, setShowHint] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [mistakes, setMistakes] = useState([]);
  const inputRef = useRef();
  const timer = useRef();

  const { phase, questions } = session;
  const word = questions[index];

  const speak = () => {
    if (word) speakText(word.word, accent, 0.9).catch(() => {});
  };

  // Her yeni kelimede otomatik oku ve kutuya odaklan.
  useEffect(() => {
    if (phase !== "play" || !word) return;
    speak();
    inputRef.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, index, word?.id]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const resetRound = () => {
    clearTimeout(timer.current);
    setIndex(0);
    setAnswer("");
    setResult(null);
    setShowHint(false);
    setCorrect(0);
    setMistakes([]);
  };

  const next = () => {
    setAnswer("");
    setResult(null);
    setShowHint(false);
    if (index + 1 >= questions.length) session.finish();
    else setIndex((i) => i + 1);
  };

  const check = (e) => {
    e?.preventDefault();
    if (result) {
      if (result === "wrong") next();
      return;
    }
    if (!answer.trim()) return;
    if (normalizeAnswer(answer) === normalizeAnswer(word.word)) {
      setResult("right");
      setCorrect((c) => c + 1);
      timer.current = setTimeout(next, 900);
    } else {
      setResult("wrong");
      setMistakes((m) => [...m, word]);
    }
  };

  const handleStart = () => {
    resetRound();
    session.start(count);
  };

  const handleClose = () => {
    resetRound();
    session.reset();
    window.speechSynthesis?.cancel();
    onClose();
  };

  return (
    <GameModal isOpen={isOpen} onClose={handleClose} title="Dinle ve Yaz" subtitle="Duyduğun kelimeyi yaz">
      {(phase === "setup" || phase === "loading") && (
        <GameSetup
          description="Kelime sesli okunacak; duyduğunu yaz. İstediğin kadar tekrar dinleyebilirsin."
          count={count}
          onCountChange={setCount}
          error={speechSupported ? session.error : "Tarayıcın sesli okumayı desteklemiyor. Bu oyunu başka bir tarayıcıda dene."}
          isLoading={phase === "loading"}
          onStart={handleStart}
          startDisabled={!speechSupported}
        />
      )}

      {phase === "play" && word && (
        <Box as="form" onSubmit={check}>
          <GameProgress current={index} total={questions.length} right={<Text color="success.600">{correct} doğru</Text>} />
          <Flex direction="column" align="center" gap={3} bg="white" borderRadius="20px" border="1px solid" borderColor="ink.100" py={8} px={4} mb={4}>
            <IconButton
              aria-label="Tekrar dinle"
              icon={<Box as="i" className="icon-volume-up" fontSize="30px" />}
              onClick={speak}
              variant="secondary"
              w="80px"
              h="80px"
              borderRadius="full"
            />
            <Text fontSize="13px" color="ink.500">
              Tekrar dinlemek için dokun
            </Text>
            {showHint ? (
              <Text fontWeight={600} color="brand.700" textAlign="center">
                {word.description} · {word.word.length} harf
              </Text>
            ) : (
              <Button size="sm" variant="ghost" onClick={() => setShowHint(true)} isDisabled={Boolean(result)}>
                İpucu göster
              </Button>
            )}
          </Flex>

          <Input
            ref={inputRef}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Kelimeyi yaz"
            aria-label="Cevabın"
            size="lg"
            h="56px"
            fontSize="20px"
            textAlign="center"
            bg="white"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            isReadOnly={Boolean(result)}
            borderColor={result === "right" ? "success.500" : result === "wrong" ? "danger.500" : undefined}
            _focusVisible={
              result
                ? { borderColor: result === "right" ? "success.500" : "danger.500", boxShadow: "none" }
                : undefined
            }
            borderWidth={result ? "2px" : undefined}
          />

          {result === "wrong" && (
            <Text mt={3} textAlign="center" color="danger.600" fontWeight={600}>
              Doğrusu: <b>{word.word}</b> ({word.description})
            </Text>
          )}
          {result === "right" && (
            <Text mt={3} textAlign="center" color="success.600" fontWeight={700}>
              Doğru!
            </Text>
          )}

          <Button type="submit" variant="primary" size="lg" w="100%" mt={4} isDisabled={!result && !answer.trim()}>
            {result === "wrong" ? "Devam" : "Kontrol et"}
          </Button>
        </Box>
      )}

      {phase === "result" && (
        <GameResult correct={correct} total={questions.length} mistakes={mistakes} onRestart={handleStart} onClose={handleClose} />
      )}
    </GameModal>
  );
}

export default ListenWriteGame;
