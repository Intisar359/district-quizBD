import { DataSource } from 'typeorm';
export interface LeaderboardEntry {
    rank: number;
    name: string;
    totalMs: number;
    correctCount: number;
    finishedAt: string;
}
export declare class LeaderboardService {
    private readonly dataSource;
    constructor(dataSource: DataSource);
    getTop(limit?: number): Promise<LeaderboardEntry[]>;
    getMyBestRuns(userId: string, userName: string): Promise<LeaderboardEntry[]>;
}
