import { User } from '../../users/entities/user.entity';
import { GameRound } from './game-round.entity';
export type GameSessionStatus = 'active' | 'finished' | 'abandoned';
export declare class GameSession {
    id: string;
    userId: string;
    user: User;
    status: GameSessionStatus;
    currentRound: number;
    correctCount: number;
    penaltyMs: number;
    totalMs: number | null;
    startedAt: Date;
    expiresAt: Date;
    finishedAt: Date | null;
    rounds: GameRound[];
}
