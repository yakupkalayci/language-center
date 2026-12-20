import { useCallback, useState } from "react";
import { getRandomWords } from "../../services/word";

// Oyunların ortak akışı: kurulum → kelimeler yükleniyor → oyun → sonuç.
// Kelimeler her turda API'den, kullanıcının tüm kelimeleri arasından rastgele gelir.
function useGameSession({ minWords = 1, poolSize = 0 } = {}) {
  const [phase, setPhase] = useState("setup");
  const [questions, setQuestions] = useState([]);
  const [pool, setPool] = useState([]);
  const [error, setError] = useState("");

  const start = useCallback(
    async (count) => {
      setError("");
      setPhase("loading");
      try {
        const res = await getRandomWords(Math.max(count || 0, poolSize, 1));
        const { words, total } = res.data.data;
        if (total < minWords) {
          setError(`Bu oyun için listende en az ${minWords} kelime olmalı. Şu an ${total} kelimen var.`);
          setPhase("setup");
          return;
        }
        setPool(words);
        setQuestions(count ? words.slice(0, count) : words);
        setPhase("play");
      } catch {
        setError("Kelimeler yüklenemedi. Tekrar dene.");
        setPhase("setup");
      }
    },
    [minWords, poolSize]
  );

  const finish = useCallback(() => setPhase("result"), []);
  const reset = useCallback(() => {
    setPhase("setup");
    setQuestions([]);
    setPool([]);
    setError("");
  }, []);

  return { phase, questions, pool, error, start, finish, reset };
}

export default useGameSession;
