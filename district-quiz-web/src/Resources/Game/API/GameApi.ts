export const GameApi = {
  START_SESSION: '/game/sessions',
  SUBMIT_ANSWER: (sessionId: string) => `/game/sessions/${sessionId}/answers`,
} as const;