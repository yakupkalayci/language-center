export type AccentChoice = 'EN_US' | 'EN_GB';

export type UserSettings = {
  dailyWordCount: number;
  accentChoice: AccentChoice;
  showDailyLearningWordModal?: boolean;
  showOnLeaderboard?: boolean;
};

export type User = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string[];
  settings: UserSettings | null;
  // Yalnızca Google ile giriş yapan hesapta false.
  hasPassword?: boolean;
};

export type SuccessResponse<T> = { status: 'success'; data: T };

export type WordType = 'NOUN' | 'VERB' | 'ADJECTIVE' | 'ADVERB' | 'PHRASE' | 'OTHER' | (string & {});

export type Word = {
  id: string;
  word: string;
  type: WordType | null;
  description: string;
  extraNotes: string | null;
  examples: string | null;
  synonyms: string | null;
  reviewStage: number;
  nextReviewAt: string | null;
  lastReviewedAt: string | null;
  packId: string | null;
  createdAt: string;
};

export type Pagination = {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
};

export type WordPage = { words: Word[]; pagination: Pagination };

export type DailyReviewStats = { dailyGoal: number; reviewedToday: number; totalWords: number };

export type DailyReview = { words: Word[]; stats: DailyReviewStats | null };

// Sunucu tarihi UTC gece yarısı olarak döner (ör. "2026-12-20T00:00:00.000Z").
export type DailyCount = { date: string; count: number };

export type LearnedWord = { id: string; wordId: string; learnedAt: string; word: Word };

export type LearnedWordsPage = { words: LearnedWord[]; pagination: Pagination; dailyCounts: DailyCount[] };

export type LeaderboardPeriod = 'week' | 'month' | 'all';

export type LeaderboardEntry = {
  rank: number;
  name: string;
  isMe: boolean;
  score: number;
  activeDays: number;
  wordsAdded: number;
  wordsReviewed: number;
};

export type LeaderboardScoring = { activeDay: number; wordAdded: number; wordReviewed: number; dailyCap: number };

export type Leaderboard = {
  period: LeaderboardPeriod;
  scoring?: LeaderboardScoring;
  totalParticipants: number;
  entries: LeaderboardEntry[];
  me: (Omit<LeaderboardEntry, 'rank'> & { rank: number | null; isVisible: boolean }) | null;
};

// --- Hazır paketler (server/api/data) ---------------------------------------

export type WordPack = {
  id: string;
  title: string;
  level: string;
  description: string;
  wordCount: number;
  addedCount: number;
  preview: string[];
};

export type MediaPack = {
  id: string;
  title: string;
  kind: string;
  year: number;
  poster: string;
  description: string;
  wordCount: number;
  addedCount: number;
  mediaId: string | null;
};

export type PackWord = {
  word: string;
  type: WordType;
  description: string;
  examples: string;
  synonyms: string;
  isAdded: boolean;
};

export type PackDetail = { id: string; title: string; words: PackWord[] };

// /packs/:id/add ve /mediaPacks/:id/add yanıtı (medya paketi ayrıca koleksiyonu döner).
export type PackAddResult = { title: string; added: number; addedToList?: number; mediaId?: string };

// --- Film & dizi koleksiyonları --------------------------------------------

export type Media = { id: string; title: string; image: string | null; packId: string | null; createdAt: string };

// Koleksiyon kelimesi: tekrar alanları yok; kart ve form Word ile aynı alanları kullanır.
export type MediaWord = {
  id: string;
  mediaId: string;
  word: string;
  type: WordType;
  description: string;
  examples: string | null;
  synonyms: string | null;
  extraNotes: string | null;
  createdAt: string;
};

export type MediaWordPage = { words: MediaWord[]; pagination: Pagination };
