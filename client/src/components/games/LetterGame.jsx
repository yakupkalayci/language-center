import { useEffect, useMemo, useRef, useState } from "react";
import { Box, Button, Flex, Text } from "@chakra-ui/react";
import GameModal from "./GameModal";
import GameSetup from "./GameSetup";
import GameProgress from "./GameProgress";
import GameResult from "./GameResult";
import useGameSession from "./useGameSession";
import { shuffle } from "../../utils/shuffle";

const MAX_LETTERS = 16;

// Boşluklar sabit kalır; diğer karakterler karıştırılmış kutucuk olur.
function buildPuzzle(word) {
  const chars = [...word.word];
  const letters = chars
    .map((char, position) => ({ char, position }))
    .filter((item) => item.char.trim() !== "");
  let tiles = shuffle(letters).map((item, id) => ({ id, char: item.char }));
  const original = letters.map((l) => l.char).join("");
  // Karışık hâli kelimenin kendisiyle aynı çıkarsa bir kez daha karıştır.
  for (let i = 0; i < 5 && tiles.length > 1 && tiles.map((t) => t.char).join("") === original; i++) {
    tiles = shuffle(tiles);
  }
  return { chars, tiles, letterCount: letters.length };
}

const isPlayable = (word) => {
  const count = [...word.word].filter((c) => c.trim() !== "").length;
  return count >= 2 && count <= MAX_LETTERS;
};

function Tile({ char, onClick, muted, state }) {
  const colors =
    state === "right"
      ? { bg: "success.50", borderColor: "success.500", color: "success.600" }
      : state === "wrong"
      ? { bg: "danger.50", borderColor: "danger.500", color: "danger.600" }
      : { bg: "white", borderColor: "ink.200", color: "ink.900" };
  return (
    <Button
      onClick={onClick}
      variant="unstyled"
      w={{ base: "40px", md: "46px" }}
      h={{ base: "46px", md: "52px" }}
      minW={0}
      border="2px solid"
      borderRadius="12px"
      fontSize="20px"
      fontWeight={800}
      textTransform="lowercase"
      boxShadow={muted ? "none" : "0 2px 0 rgba(20,19,40,0.08)"}
      visibility={muted ? "hidden" : "visible"}
      {...colors}
    >
      {char}
    </Button>
  );
}

function LetterGame({ isOpen, onClose }) {
  // Uygun kelime bulmak için soru sayısından fazlasını çek.
  const session = useGameSession({ minWords: 1, poolSize: 50 });
  const [count, setCount] = useState(10);
  const [index, setIndex] = useState(0);
  const [placed, setPlaced] = useState([]); // kutucuk id'leri, sırasıyla
  const [state, setState] = useState(null); // null | "right" | "wrong" | "revealed"
  const [correct, setCorrect] = useState(0);
  const [mistakes, setMistakes] = useState([]);
  const timer = useRef();

  const { phase } = session;
  const words = useMemo(() => session.pool.filter(isPlayable).slice(0, count), [session.pool, count]);
  const word = words[index];
  const puzzle = useMemo(() => (word ? buildPuzzle(word) : null), [word]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const resetRound = () => {
    clearTimeout(timer.current);
    setIndex(0);
    setPlaced([]);
    setState(null);
    setCorrect(0);
    setMistakes([]);
  };

  const next = () => {
    setPlaced([]);
    setState(null);
    if (index + 1 >= words.length) session.finish();
    else setIndex((i) => i + 1);
  };

  const evaluate = (nextPlaced) => {
    if (nextPlaced.length !== puzzle.letterCount) return;
    const built = nextPlaced.map((id) => puzzle.tiles[id].char).join("");
    const target = puzzle.chars.filter((c) => c.trim() !== "").join("");
    if (built.toLocaleLowerCase("en-US") === target.toLocaleLowerCase("en-US")) {
      setState("right");
      setCorrect((c) => c + 1);
      timer.current = setTimeout(next, 900);
    } else {
      setState("wrong");
    }
  };

  const placeTile = (id) => {
    if (state === "right" || state === "revealed" || placed.includes(id)) return;
    const nextPlaced = [...placed, id];
    setPlaced(nextPlaced);
    setState(null);
    evaluate(nextPlaced);
  };

  const removeAt = (slot) => {
    if (state === "right" || state === "revealed") return;
    setPlaced((p) => p.filter((_, i) => i !== slot));
    setState(null);
  };

  const reveal = () => {
    setState("revealed");
    setMistakes((m) => [...m, word]);
  };

  // Klavyeyle oynama: harfe bas → uygun kutucuğu yerleştir, Backspace → geri al.
  useEffect(() => {
    if (phase !== "play" || !puzzle) return undefined;
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Backspace") {
        e.preventDefault();
        if (placed.length) removeAt(placed.length - 1);
        return;
      }
      if (e.key.length !== 1) return;
      const tile = puzzle.tiles.find(
        (t) => !placed.includes(t.id) && t.char.toLocaleLowerCase("en-US") === e.key.toLocaleLowerCase("en-US")
      );
      if (tile) placeTile(tile.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const handleStart = () => {
    resetRound();
    session.start(count);
  };

  const handleClose = () => {
    resetRound();
    session.reset();
    onClose();
  };

  // Cevap alanı: boşluklar sabit, diğer yerler sırayla dolar.
  const renderSlots = () => {
    let letterIndex = 0;
    const target = puzzle.chars;
    return target.map((char, position) => {
      if (char.trim() === "") return <Box key={`space-${position}`} w="14px" />;
      const slot = letterIndex++;
      const tileId = placed[slot];
      const shown =
        state === "revealed" ? char : tileId !== undefined ? puzzle.tiles[tileId].char : "";
      if (!shown) {
        return (
          <Box
            key={`slot-${position}`}
            w={{ base: "40px", md: "46px" }}
            h={{ base: "46px", md: "52px" }}
            borderRadius="12px"
            border="2px dashed"
            borderColor="ink.200"
          />
        );
      }
      return (
        <Tile
          key={`slot-${position}`}
          char={shown}
          state={state === "revealed" ? "wrong" : state}
          onClick={() => removeAt(slot)}
        />
      );
    });
  };

  const noPlayableWords = phase === "play" && words.length === 0;

  return (
    <GameModal isOpen={isOpen} onClose={handleClose} title="Harfleri Diz" subtitle="Karışık harflerden kelimeyi kur">
      {(phase === "setup" || phase === "loading" || noPlayableWords) && (
        <GameSetup
          description="Türkçe anlamı verilen kelimenin harfleri karışık. Harflere doğru sırayla dokun; yanlış harfe tekrar dokunarak geri alabilirsin."
          count={count}
          onCountChange={setCount}
          error={noPlayableWords ? `Listende bu oyuna uygun (2–${MAX_LETTERS} harfli) kelime bulunamadı.` : session.error}
          isLoading={phase === "loading"}
          onStart={handleStart}
        />
      )}

      {phase === "play" && puzzle && (
        <Box>
          <GameProgress current={index} total={words.length} right={<Text color="success.600">{correct} doğru</Text>} />
          <Box bg="white" borderRadius="20px" border="1px solid" borderColor="ink.100" py={6} px={4} textAlign="center" mb={5}>
            <Text fontSize="13px" color="ink.500" fontWeight={600}>
              Anlamı
            </Text>
            <Text fontSize={{ base: "22px", md: "24px" }} fontWeight={800} color="brand.700" wordBreak="break-word">
              {word.description}
            </Text>
          </Box>

          <Flex justify="center" gap={1.5} wrap="wrap" mb={6} minH="52px">
            {renderSlots()}
          </Flex>

          <Flex justify="center" gap={1.5} wrap="wrap" mb={5}>
            {puzzle.tiles.map((tile) => (
              <Tile key={tile.id} char={tile.char} muted={placed.includes(tile.id) || state === "revealed"} onClick={() => placeTile(tile.id)} />
            ))}
          </Flex>

          {state === "wrong" && (
            <Text textAlign="center" color="danger.600" fontWeight={600} mb={3}>
              Olmadı. Harflere dokunarak düzelt.
            </Text>
          )}
          {state === "right" && (
            <Text textAlign="center" color="success.600" fontWeight={700} mb={3}>
              Doğru!
            </Text>
          )}

          {state === "revealed" ? (
            <Button variant="primary" w="100%" onClick={next} autoFocus>
              Devam
            </Button>
          ) : (
            <Flex gap={2}>
              <Button variant="outline" flex={1} onClick={() => setPlaced([])} isDisabled={!placed.length || state === "right"}>
                Temizle
              </Button>
              <Button variant="ghost" flex={1} onClick={reveal} isDisabled={state === "right"}>
                Pas geç
              </Button>
            </Flex>
          )}
        </Box>
      )}

      {phase === "result" && (
        <GameResult correct={correct} total={words.length} mistakes={mistakes} onRestart={handleStart} onClose={handleClose} />
      )}
    </GameModal>
  );
}

export default LetterGame;
