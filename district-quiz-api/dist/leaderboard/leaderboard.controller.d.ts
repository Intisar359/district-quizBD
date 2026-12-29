import type { AuthenticatedRequest } from '../auth/jwt-auth.guard';
import { LeaderboardService } from './leaderboard.service';
import { LeaderboardQueryDto } from './dto/leaderboard-query.dto';
export declare class LeaderboardController {
    private readonly leaderboardService;
    constructor(leaderboardService: LeaderboardService);
    getLeaderboard(query: LeaderboardQueryDto): Promise<import("./leaderboard.service").LeaderboardEntry[]>;
    getMyRuns(req: AuthenticatedRequest): Promise<import("./leaderboard.service").LeaderboardEntry[]>;
}
