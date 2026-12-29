import { DataSource } from 'typeorm';
import { AnswerDto } from './dto/answer.dto';
export interface StartSessionResponse {
    sessionId: string;
    round: number;
    totalRounds: number;
    districtName: string;
}
export interface SubmitAnswerResponse {
    correct: boolean;
    correctDistrictId: string;
    next: {
        round: number;
        districtName: string;
    } | null;
    result: {
        totalMs: number;
        correctCount: number;
        penaltyMs: number;
    } | null;
}
export declare class GameService {
    private readonly dataSource;
    private readonly logger;
    constructor(dataSource: DataSource);
    startSession(userId: string): Promise<StartSessionResponse>;
    submitAnswer(id: string, userId: string, dto: AnswerDto): Promise<SubmitAnswerResponse>;
}
