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
