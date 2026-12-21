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

export type Leaderboard = {
  period: LeaderboardPeriod;
  totalParticipants: number;
  entries: LeaderboardEntry[];
  me: (Omit<LeaderboardEntry, 'rank'> & { rank: number | null; isVisible: boolean }) | null;
};
