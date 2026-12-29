import { z } from 'zod';
import { getAxios } from '@/config/axios-config';
import { GameApi } from '../API/GameApi';

export const startSessionResponseSchema = z.object({
  sessionId: z.string().uuid(),
  round: z.number().int(),
  totalRounds: z.number().int(),
  districtName: z.string(),
});

export const answerRequestSchema = z.object({
  sessionId: z.string().uuid(),
  round: z.number().int().min(1).max(10),
  districtId: z.string().regex(/^d(0[1-9]|[1-5][0-9]|6[0-4])$/),
});

export const gameResultSchema = z.object({
  totalMs: z.number().int(),
  correctCount: z.number().int(),
  penaltyMs: z.number().int(),
});

export const answerResponseSchema = z.object({
  correct: z.boolean(),
  correctDistrictId: z.string(),
  next: z
    .object({
      round: z.number().int(),
      districtName: z.string(),
    })
    .nullable(),
  result: gameResultSchema.nullable(),
});

export type StartSessionResponse = z.infer<typeof startSessionResponseSchema>;
export type AnswerRequest = z.infer<typeof answerRequestSchema>;
export type GameResult = z.infer<typeof gameResultSchema>;
export type AnswerResponse = z.infer<typeof answerResponseSchema>;

export const GameServices = {
  async startSession(): Promise<StartSessionResponse> {
    const res = await getAxios(true).post(GameApi.START_SESSION);
    return startSessionResponseSchema.parse(res.data);
  },

  async submitAnswer(input: AnswerRequest): Promise<AnswerResponse> {
    const valid = answerRequestSchema.parse(input);
    const res = await getAxios(true).post(
      GameApi.SUBMIT_ANSWER(valid.sessionId),
      {
        round: valid.round,
        districtId: valid.districtId,
      },
    );
    return answerResponseSchema.parse(res.data);
  },
};