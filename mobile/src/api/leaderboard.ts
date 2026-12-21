import type { Leaderboard, LeaderboardPeriod, SuccessResponse } from '@/types/api';

import { api } from './client';

export async function getLeaderboard(period: LeaderboardPeriod = 'week') {
  const res = await api.get<SuccessResponse<Leaderboard>>('/leaderboard', { params: { period } });
  return res.data.data;
}
