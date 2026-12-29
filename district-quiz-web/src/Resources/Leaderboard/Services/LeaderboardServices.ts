import { z } from 'zod';
import { getAxios } from '@/config/axios-config';
import { LeaderboardApi } from '../API/LeaderboardApi';

export const leaderboardRowSchema = z.object({
  rank: z.number().int(),
  name: z.string(),
  totalMs: z.number().int(),
  correctCount: z.number().int(),
  finishedAt: z.string(),
});

const leaderboardListSchema = z.array(leaderboardRowSchema);

export type LeaderboardRow = z.infer<typeof leaderboardRowSchema>;

export const LeaderboardServices = {
  async getTop(limit = 10): Promise<LeaderboardRow[]> {
    const res = await getAxios(false).get(LeaderboardApi.TOP(limit));
    return leaderboardListSchema.parse(res.data);
  },

  async getMyBestRuns(): Promise<LeaderboardRow[]> {
    const res = await getAxios(true).get(LeaderboardApi.ME);
    return leaderboardListSchema.parse(res.data);
  },
};