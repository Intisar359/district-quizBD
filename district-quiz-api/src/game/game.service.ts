import {
  ConflictException,
  ForbiddenException,
  GoneException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { District } from '../districts/entities/district.entity';
import { GameSession } from './entities/game-session.entity';
import { GameRound } from './entities/game-round.entity';
import { AnswerDto } from './dto/answer.dto';

const TOTAL_ROUNDS = 10;
const PENALTY_MS = 5_000;
const SESSION_DURATION_MS = 5 * 60 * 1000;

export interface StartSessionResponse {
  sessionId: string;
  round: number;
  totalRounds: number;
  districtName: string;
}

export interface SubmitAnswerResponse {
  correct: boolean;
  correctDistrictId: string;
  next: { round: number; districtName: string } | null;
  result: { totalMs: number; correctCount: number; penaltyMs: number } | null;
}

@Injectable()
export class GameService {
  private readonly logger = new Logger(GameService.name);

  constructor(private readonly dataSource: DataSource) {}

  async startSession(userId: string): Promise<StartSessionResponse> {
    return this.dataSource.transaction(async (m) => {
      // Mark any older active sessions for this player as abandoned
      await m.update(
        GameSession,
        { userId, status: 'active' },
        { status: 'abandoned' },
      );

      const allDistricts = await m.find(District);
      if (allDistricts.length < TOTAL_ROUNDS) {
        throw new InternalServerErrorException(
          'Districts database is not seeded',
        );
      }

      // Fisher-Yates shuffle to pick 10 distinct random districts
      const pool = [...allDistricts];
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      const picked = pool.slice(0, TOTAL_ROUNDS);

      const now = new Date();
      const session = m.create(GameSession, {
        userId,
        status: 'active',
        currentRound: 1,
        correctCount: 0,
        penaltyMs: 0,
        totalMs: null,
        startedAt: now,
        expiresAt: new Date(now.getTime() + SESSION_DURATION_MS),
        finishedAt: null,
      });
      const savedSession = await m.save(GameSession, session);

      const rounds = picked.map((district, index) =>
        m.create(GameRound, {
          sessionId: savedSession.id,
          roundNo: index + 1,
          districtId: district.id,
          chosenDistrictId: null,
          isCorrect: null,
          servedAt: index === 0 ? now : null,
          answeredAt: null,
        }),
      );
      await m.save(GameRound, rounds);

      return {
        sessionId: savedSession.id,
        round: 1,
        totalRounds: TOTAL_ROUNDS,
        districtName: picked[0].name,
      };
    });
  }

  async submitAnswer(
    id: string,
    userId: string,
    dto: AnswerDto,
  ): Promise<SubmitAnswerResponse> {
    return this.dataSource.transaction(async (m) => {
      const session = await m.findOne(GameSession, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });

      if (!session) throw new NotFoundException('Game not found');
      if (session.userId !== userId) {
        throw new ForbiddenException('Not your game');
      }
      if (session.status !== 'active') {
        throw new ConflictException('Game is over');
      }

      const now = new Date();
      if (now > session.expiresAt) {
        session.status = 'abandoned';
        await m.save(GameSession, session);
        throw new GoneException('Game expired');
      }

      if (dto.round !== session.currentRound) {
        throw new ConflictException('Wrong round');
      }

      const round = await m.findOneByOrFail(GameRound, {
        sessionId: id,
        roundNo: dto.round,
      });

      if (round.answeredAt !== null) {
        throw new ConflictException('Round already answered');
      }

      const isCorrect = dto.districtId === round.districtId;
      round.chosenDistrictId = dto.districtId;
      round.isCorrect = isCorrect;
      round.answeredAt = now;
      await m.save(GameRound, round);

      if (isCorrect) {
        session.correctCount += 1;
      } else {
        session.penaltyMs += PENALTY_MS;
      }

      if (dto.round === TOTAL_ROUNDS) {
        session.status = 'finished';
        session.finishedAt = now;
        const elapsedMs = now.getTime() - session.startedAt.getTime();
        session.totalMs = elapsedMs + session.penaltyMs;
        await m.save(GameSession, session);

        this.logger.log(
          `Finished game ${session.id} for user ${userId}: totalMs=${session.totalMs}, correct=${session.correctCount}/${TOTAL_ROUNDS}`,
        );

        return {
          correct: isCorrect,
          correctDistrictId: round.districtId,
          next: null,
          result: {
            totalMs: session.totalMs,
            correctCount: session.correctCount,
            penaltyMs: session.penaltyMs,
          },
        };
      }

      const nextRoundNo = dto.round + 1;
      session.currentRound = nextRoundNo;
      await m.save(GameSession, session);

      const nextRound = await m.findOneByOrFail(GameRound, {
        sessionId: id,
        roundNo: nextRoundNo,
      });
      nextRound.servedAt = now;
      await m.save(GameRound, nextRound);

      const nextDistrict = await m.findOneByOrFail(District, {
        id: nextRound.districtId,
      });

      return {
        correct: isCorrect,
        correctDistrictId: round.districtId,
        next: {
          round: nextRoundNo,
          districtName: nextDistrict.name,
        },
        result: null,
      };
    });
  }
}