export const LeaderboardApi = {
  TOP: (limit: number) => `/leaderboard?limit=${limit}`,
  ME: '/leaderboard/me',
} as const;