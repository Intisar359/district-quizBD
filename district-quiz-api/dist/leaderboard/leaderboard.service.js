"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LeaderboardService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
const game_session_entity_1 = require("../game/entities/game-session.entity");
let LeaderboardService = class LeaderboardService {
    dataSource;
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    async getTop(limit = 10) {
        const rows = await this.dataSource.query(`
      SELECT u.name, b."totalMs", b."correctCount", b."finishedAt"
      FROM (
        SELECT DISTINCT ON ("userId") *
        FROM game_sessions
        WHERE status = 'finished'
        ORDER BY "userId", "totalMs", "finishedAt"
      ) b
      JOIN users u ON u.id = b."userId"
      ORDER BY b."totalMs", b."finishedAt"
      LIMIT $1;
      `, [limit]);
        return rows.map((row, idx) => ({
            rank: idx + 1,
            name: row.name,
            totalMs: Number(row.totalMs),
            correctCount: Number(row.correctCount),
            finishedAt: row.finishedAt instanceof Date
                ? row.finishedAt.toISOString()
                : new Date(row.finishedAt).toISOString(),
        }));
    }
    async getMyBestRuns(userId, userName) {
        const sessions = await this.dataSource.getRepository(game_session_entity_1.GameSession).find({
            where: { userId, status: 'finished' },
            order: { totalMs: 'ASC', finishedAt: 'ASC' },
            take: 10,
        });
        return sessions.map((s, idx) => ({
            rank: idx + 1,
            name: userName,
            totalMs: s.totalMs ?? 0,
            correctCount: s.correctCount,
            finishedAt: (s.finishedAt ?? s.startedAt).toISOString(),
        }));
    }
};
exports.LeaderboardService = LeaderboardService;
exports.LeaderboardService = LeaderboardService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeorm_1.DataSource])
], LeaderboardService);
//# sourceMappingURL=leaderboard.service.js.map