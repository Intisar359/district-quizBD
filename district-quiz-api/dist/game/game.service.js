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
var GameService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
const district_entity_1 = require("../districts/entities/district.entity");
const game_session_entity_1 = require("./entities/game-session.entity");
const game_round_entity_1 = require("./entities/game-round.entity");
const TOTAL_ROUNDS = 10;
const PENALTY_MS = 5_000;
const SESSION_DURATION_MS = 5 * 60 * 1000;
let GameService = GameService_1 = class GameService {
    dataSource;
    logger = new common_1.Logger(GameService_1.name);
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    async startSession(userId) {
        return this.dataSource.transaction(async (m) => {
            await m.update(game_session_entity_1.GameSession, { userId, status: 'active' }, { status: 'abandoned' });
            const allDistricts = await m.find(district_entity_1.District);
            if (allDistricts.length < TOTAL_ROUNDS) {
                throw new common_1.InternalServerErrorException('Districts database is not seeded');
            }
            const pool = [...allDistricts];
            for (let i = pool.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [pool[i], pool[j]] = [pool[j], pool[i]];
            }
            const picked = pool.slice(0, TOTAL_ROUNDS);
            const now = new Date();
            const session = m.create(game_session_entity_1.GameSession, {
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
            const savedSession = await m.save(game_session_entity_1.GameSession, session);
            const rounds = picked.map((district, index) => m.create(game_round_entity_1.GameRound, {
                sessionId: savedSession.id,
                roundNo: index + 1,
                districtId: district.id,
                chosenDistrictId: null,
                isCorrect: null,
                servedAt: index === 0 ? now : null,
                answeredAt: null,
            }));
            await m.save(game_round_entity_1.GameRound, rounds);
            return {
                sessionId: savedSession.id,
                round: 1,
                totalRounds: TOTAL_ROUNDS,
                districtName: picked[0].name,
            };
        });
    }
    async submitAnswer(id, userId, dto) {
        return this.dataSource.transaction(async (m) => {
            const session = await m.findOne(game_session_entity_1.GameSession, {
                where: { id },
                lock: { mode: 'pessimistic_write' },
            });
            if (!session)
                throw new common_1.NotFoundException('Game not found');
            if (session.userId !== userId) {
                throw new common_1.ForbiddenException('Not your game');
            }
            if (session.status !== 'active') {
                throw new common_1.ConflictException('Game is over');
            }
            const now = new Date();
            if (now > session.expiresAt) {
                session.status = 'abandoned';
                await m.save(game_session_entity_1.GameSession, session);
                throw new common_1.GoneException('Game expired');
            }
            if (dto.round !== session.currentRound) {
                throw new common_1.ConflictException('Wrong round');
            }
            const round = await m.findOneByOrFail(game_round_entity_1.GameRound, {
                sessionId: id,
                roundNo: dto.round,
            });
            if (round.answeredAt !== null) {
                throw new common_1.ConflictException('Round already answered');
            }
            const isCorrect = dto.districtId === round.districtId;
            round.chosenDistrictId = dto.districtId;
            round.isCorrect = isCorrect;
            round.answeredAt = now;
            await m.save(game_round_entity_1.GameRound, round);
            if (isCorrect) {
                session.correctCount += 1;
            }
            else {
                session.penaltyMs += PENALTY_MS;
            }
            if (dto.round === TOTAL_ROUNDS) {
                session.status = 'finished';
                session.finishedAt = now;
                const elapsedMs = now.getTime() - session.startedAt.getTime();
                session.totalMs = elapsedMs + session.penaltyMs;
                await m.save(game_session_entity_1.GameSession, session);
                this.logger.log(`Finished game ${session.id} for user ${userId}: totalMs=${session.totalMs}, correct=${session.correctCount}/${TOTAL_ROUNDS}`);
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
            await m.save(game_session_entity_1.GameSession, session);
            const nextRound = await m.findOneByOrFail(game_round_entity_1.GameRound, {
                sessionId: id,
                roundNo: nextRoundNo,
            });
            nextRound.servedAt = now;
            await m.save(game_round_entity_1.GameRound, nextRound);
            const nextDistrict = await m.findOneByOrFail(district_entity_1.District, {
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
};
exports.GameService = GameService;
exports.GameService = GameService = GameService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeorm_1.DataSource])
], GameService);
//# sourceMappingURL=game.service.js.map