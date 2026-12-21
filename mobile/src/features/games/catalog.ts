export type GameId = 'matching' | 'quiz' | 'listen' | 'letters' | 'truefalse';

export type GameInfo = {
  id: GameId;
  name: string;
  icon: string;
  description: string;
  minWords: number;
};

// Web'deki WordGamesPage listesi: aynı adlar, simgeler ve en az kelime sayıları.
export const GAMES: GameInfo[] = [
  { id: 'matching', name: 'Eşleştirme', icon: '🧩', description: 'Kelimeleri anlamlarıyla eşleştir.', minWords: 2 },
  { id: 'quiz', name: 'Hızlı Test', icon: '✅', description: 'Dört şıktan doğru anlamı seç.', minWords: 4 },
  { id: 'listen', name: 'Dinle ve Yaz', icon: '🎧', description: 'Duyduğun kelimeyi doğru yaz.', minWords: 1 },
  { id: 'letters', name: 'Harfleri Diz', icon: '🔤', description: 'Karışık harflerden kelimeyi kur.', minWords: 1 },
  {
    id: 'truefalse',
    name: 'Doğru mu, Yanlış mı?',
    icon: '⚡',
    description: '60 saniyede olabildiğince çok doğru cevap.',
    minWords: 2,
  },
];

export const findGame = (id: string | undefined) => GAMES.find((game) => game.id === id);
