import { GameSession } from './game-session.entity';
import { District } from '../../districts/entities/district.entity';
export declare class GameRound {
    id: string;
    sessionId: string;
    session: GameSession;
    roundNo: number;
    districtId: string;
    district: District;
    chosenDistrictId: string | null;
    isCorrect: boolean | null;
    servedAt: Date | null;
    answeredAt: Date | null;
}
