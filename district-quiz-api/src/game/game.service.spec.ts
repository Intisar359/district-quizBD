import {
  ConflictException,
  ForbiddenException,
  GoneException,
} from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { GameService } from './game.service';
import { GameSession } from './entities/game-session.entity';
import { GameRound } from './entities/game-round.entity';
import { District } from '../districts/entities/district.entity';

describe('GameService.submitAnswer', () => {
  const userId = '11111111-1111-1111-1111-111111111111';
  const otherUserId = '22222222-2222-2222-2222-222222222222';
  const sessionId = '33333333-3333-3333-3333-333333333333';

  function buildService(mockManager: Partial<EntityManager>): GameService {
    const dataSource = {
      transaction: jest.fn(
        async (cb: (m: EntityManager) => Promise<unknown>) =>
          cb(mockManager as EntityManager),
      ),
    } as unknown as DataSource;
    return new GameService(dataSource);
  }

  function makeSession(overrides: Partial<GameSession> = {}): GameSession {
    const now = new Date();
    return {
      id: sessionId,
      userId,
      status: 'active',
      currentRound: 1,
      correctCount: 0,
      penaltyMs: 0,
      totalMs: null,
      startedAt: new Date(now.getTime() - 10_000),
      expiresAt: new Date(now.getTime() + 60_000),
      finishedAt: null,
      ...overrides,
    } as GameSession;
  }

  it('scores a correct answer and returns the next district', async () => {
    const session = makeSession({ currentRound: 1 });
    const round1 = {
      sessionId,
      roundNo: 1,
      districtId: 'd01',
      answeredAt: null,
    } as GameRound;
    const round2 = {
      sessionId,
      roundNo: 2,
      districtId: 'd02',
      servedAt: null,
    } as GameRound;

    const manager: Partial<EntityManager> = {
      findOne: jest.fn().mockResolvedValue(session),
      findOneByOrFail: jest
        .fn()
        .mockResolvedValueOnce(round1)
        .mockResolvedValueOnce(round2)
        .mockResolvedValueOnce({ id: 'd02', name: 'Sylhet' } as District),
      save: jest.fn(async (_entity, value) => value),
    };

    const service = buildService(manager);
    const res = await service.submitAnswer(sessionId, userId, {
      round: 1,
      districtId: 'd01',
    });

    expect(res.correct).toBe(true);
    expect(res.correctDistrictId).toBe('d01');
    expect(res.next).toEqual({ round: 2, districtName: 'Sylhet' });
    expect(res.result).toBeNull();
    expect(session.correctCount).toBe(1);
    expect(session.penaltyMs).toBe(0);
    expect(session.currentRound).toBe(2);
  });

  it('adds 5000ms penalty on a wrong answer', async () => {
    const session = makeSession({ currentRound: 1 });
    const round1 = {
      sessionId,
      roundNo: 1,
      districtId: 'd01',
      answeredAt: null,
    } as GameRound;
    const round2 = {
      sessionId,
      roundNo: 2,
      districtId: 'd02',
      servedAt: null,
    } as GameRound;

    const manager: Partial<EntityManager> = {
      findOne: jest.fn().mockResolvedValue(session),
      findOneByOrFail: jest
        .fn()
        .mockResolvedValueOnce(round1)
        .mockResolvedValueOnce(round2)
        .mockResolvedValueOnce({ id: 'd02', name: 'Bogura' } as District),
      save: jest.fn(async (_entity, value) => value),
    };

    const service = buildService(manager);
    const res = await service.submitAnswer(sessionId, userId, {
      round: 1,
      districtId: 'd09',
    });

    expect(res.correct).toBe(false);
    expect(res.correctDistrictId).toBe('d01');
    expect(session.penaltyMs).toBe(5000);
    expect(session.correctCount).toBe(0);
  });

  it('throws 409 Conflict for wrong round', async () => {
    const session = makeSession({ currentRound: 3 });
    const manager: Partial<EntityManager> = {
      findOne: jest.fn().mockResolvedValue(session),
    };
    const service = buildService(manager);

    await expect(
      service.submitAnswer(sessionId, userId, { round: 2, districtId: 'd01' }),
    ).rejects.toThrow(ConflictException);
  });

  it('throws 410 Gone for an expired game', async () => {
    const session = makeSession({
      expiresAt: new Date(Date.now() - 1_000),
    });
    const manager: Partial<EntityManager> = {
      findOne: jest.fn().mockResolvedValue(session),
      save: jest.fn(async (_entity, value) => value),
    };
    const service = buildService(manager);

    await expect(
      service.submitAnswer(sessionId, userId, { round: 1, districtId: 'd01' }),
    ).rejects.toThrow(GoneException);
  });

  it("throws 403 Forbidden for another player's game", async () => {
    const session = makeSession({ userId: otherUserId });
    const manager: Partial<EntityManager> = {
      findOne: jest.fn().mockResolvedValue(session),
    };
    const service = buildService(manager);

    await expect(
      service.submitAnswer(sessionId, userId, { round: 1, districtId: 'd01' }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('finishes the session on round 10 and calculates totalMs', async () => {
    const session = makeSession({
      currentRound: 10,
      correctCount: 8,
      penaltyMs: 5000,
    });
    const round10 = {
      sessionId,
      roundNo: 10,
      districtId: 'd10',
      answeredAt: null,
    } as GameRound;

    const manager: Partial<EntityManager> = {
      findOne: jest.fn().mockResolvedValue(session),
      findOneByOrFail: jest.fn().mockResolvedValueOnce(round10),
      save: jest.fn(async (_entity, value) => value),
    };

    const service = buildService(manager);
    const res = await service.submitAnswer(sessionId, userId, {
      round: 10,
      districtId: 'd10',
    });

    expect(res.next).toBeNull();
    expect(res.result).not.toBeNull();
    expect(res.result?.correctCount).toBe(9);
    expect(res.result?.penaltyMs).toBe(5000);
    expect(res.result?.totalMs).toBeGreaterThanOrEqual(15_000);
    expect(session.status).toBe('finished');
    expect(session.finishedAt).toBeInstanceOf(Date);
  });
});