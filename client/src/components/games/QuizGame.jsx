import { useEffect, useMemo, useRef, useState } from "react";
import { Box, Button, Flex, Text } from "@chakra-ui/react";
import GameModal from "./GameModal";
import GameSetup from "./GameSetup";
import GameProgress from "./GameProgress";
import GameResult from "./GameResult";
import useGameSession from "./useGameSession";
import { shuffle } from "../../utils/shuffle";
import { sameMeaning } from "./answerUtils";

const OPTION_COUNT = 4;
const DIRECTIONS = [
  { value: "en-tr", label: "İngilizce → Türkçe" },
  { value: "tr-en", label: "Türkçe → İngilizce" },
];

// Bir soru için doğru cevap + havuzdan farklı anlamlı 3 yanlış şık.
function buildQuestion(word, pool, direction) {
  const key = direction === "en-tr" ? "description" : "word";
  const distractors = [];
  for (const candidate of shuffle(pool)) {
    if (distractors.length === OPTION_COUNT - 1) break;
    if (candidate.id === word.id) continue;
    if (sameMeaning(candidate[key], word[key])) continue;
    if (distractors.some((d) => sameMeaning(d[key], candidate[key]))) continue;
    distractors.push(candidate);
  }
  const options = shuffle([word, ...distractors]).map((item) => ({ id: item.id, text: item[key] }));
  return {
    word,
    prompt: direction === "en-tr" ? word.word : word.description,
    options,
  };
}

function QuizGame({ isOpen, onClose }) {
  const session = useGameSession({ minWords: OPTION_COUNT, poolSize: 30 });
  const [count, setCount] = useState(10);
  const [direction, setDirection] = useState("en-tr");
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [correct, setCorrect] = useState(0);
  const [mistakes, setMistakes] = useState([]);
  const timer = useRef();

  const questions = useMemo(
    () => session.questions.map((word) => buildQuestion(word, session.pool, direction)),
    // Sorular yalnızca yeni tur başlayınca kurulur.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [session.questions]
  );
  const question = questions[index];

  useEffect(() => () => clearTimeout(timer.current), []);

  const resetRound = () => {
    clearTimeout(timer.current);
    setIndex(0);
    setSelected(null);
    setCorrect(0);
    setMistakes([]);
  };

  const handleStart = () => {
    resetRound();
    session.start(count);
  };

  const next = () => {
    setSelected(null);
    if (index + 1 >= questions.length) session.finish();
    else setIndex((i) => i + 1);
  };

  const handleAnswer = (option) => {
    if (selected) return;
    setSelected(option.id);
    if (option.id === question.word.id) {
      setCorrect((c) => c + 1);
      timer.current = setTimeout(next, 800);
    } else {
      setMistakes((m) => [...m, question.word]);
    }
  };

  const handleClose = () => {
    resetRound();
    session.reset();
    onClose();
  };

  const optionStyle = (option) => {
    if (!selected) return {};
    if (option.id === question.word.id) return { bg: "success.50", borderColor: "success.500", color: "success.600" };
    if (option.id === selected) return { bg: "danger.50", borderColor: "danger.500", color: "danger.600" };
    return { opacity: 0.6 };
  };

  return (
    <GameModal isOpen={isOpen} onClose={handleClose} title="Hızlı Test" subtitle="Doğru anlamı seç">
      {(session.phase === "setup" || session.phase === "loading") && (
        <GameSetup
          description="Her soruda bir kelime ve dört şık göreceksin. Doğru anlamı seç."
          count={count}
          onCountChange={setCount}
          error={session.error}
          isLoading={session.phase === "loading"}
          onStart={handleStart}
        >
          <Box>
            <Text fontWeight={700} mb={2}>
              Yön
            </Text>
            <Flex gap={2} wrap="wrap">
              {DIRECTIONS.map((option) => (
                <Button
                  key={option.value}
                  size="sm"
                  variant={direction === option.value ? "primary" : "outline"}
                  aria-pressed={direction === option.value}
                  onClick={() => setDirection(option.value)}
                >
                  {option.label}
                </Button>
              ))}
            </Flex>
          </Box>
        </GameSetup>
      )}

      {session.phase === "play" && question && (
        <Box>
          <GameProgress current={index} total={questions.length} right={<Text color="success.600">{correct} doğru</Text>} />
          <Box bg="white" borderRadius="20px" border="1px solid" borderColor="ink.100" py={8} px={4} textAlign="center" mb={4}>
            <Text fontSize={{ base: "26px", md: "30px" }} fontWeight={800} wordBreak="break-word">
              {question.prompt}
            </Text>
          </Box>
          <Flex direction="column" gap={2}>
            {question.options.map((option) => (
              <Button
                key={option.id}
                variant="outline"
                bg="white"
                h="auto"
                minH="52px"
                py={3}
                whiteSpace="normal"
                justifyContent="flex-start"
                textAlign="left"
                fontWeight={600}
                onClick={() => handleAnswer(option)}
                {...optionStyle(option)}
                _disabled={{}}
                isDisabled={Boolean(selected)}
              >
                {option.text}
              </Button>
            ))}
          </Flex>
          {selected && selected !== question.word.id && (
            <Button variant="primary" w="100%" mt={4} onClick={next} autoFocus>
              Devam
            </Button>
          )}
        </Box>
      )}

      {session.phase === "result" && (
        <GameResult correct={correct} total={questions.length} mistakes={mistakes} onRestart={handleStart} onClose={handleClose} />
      )}
    </GameModal>
  );
}

export default QuizGame;
